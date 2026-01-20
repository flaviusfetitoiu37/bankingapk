import React, { useState, useCallback, useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, TextInput, TouchableOpacity, FlatList, Alert, Keyboard, ScrollView, KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

const CATEGORIES = ["Mâncare", "Cumpărături", "Mașină", "Casino", "Facturi", "Distracție", "Haine", "Altele"];

export default function WalletScreen() {
  const [cards, setCards] = useState([]);
  const [selectedCardId, setSelectedCardId] = useState(null);
  
  const [cardName, setCardName] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [mode, setMode] = useState('EDIT'); 
  const [loading, setLoading] = useState(false);
  
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  const API_URL = 'http://192.168.101.70:8080/api'; 

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => setKeyboardVisible(true)
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => setKeyboardVisible(false)
    );

    return () => {
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  }, []);

  const fetchCards = async () => {
    try {
      const response = await fetch(`${API_URL}/cards?userId=1`);
      if (response.ok) {
        const data = await response.json();
        setCards(data);
      }
    } catch (error) { console.log(error); }
  };

  useFocusEffect(
    useCallback(() => {
      fetchCards();
      clearForm();
    }, [])
  );

  const clearForm = () => {
      setCardName('');
      setAmount('');
      setSelectedCardId(null);
      setSelectedCategory(null);
      setMode('EDIT');
      Keyboard.dismiss();
  };

  const handleSelectCard = (card) => {
      setCardName(card.name);
      setAmount('');
      setSelectedCardId(card.id);
      setMode('EDIT'); 
      setSelectedCategory(null);
  };

  const getAmountValue = () => {
      if (!amount) return null; 
      const validFormat = /^[0-9]+([,.][0-9]{1,2})?$/;
      if (!validFormat.test(amount)) return "INVALID";
      const cleanAmount = amount.replace(',', '.');
      const parsed = parseFloat(cleanAmount);
      return isNaN(parsed) ? null : parsed;
  };

  const handleSaveCard = async (action = 'ADD') => {
    if (!cardName) { Alert.alert("Eroare", "Cardul trebuie să aibă un nume."); return; }
    setLoading(true);
    try {
        let val = 0;
        if (amount) {
            val = getAmountValue();
            if (val === "INVALID" || val === null) {
                Alert.alert("Eroare", "Suma invalidă."); setLoading(false); return;
            }
        }

        if (!selectedCardId) {
            let url = `${API_URL}/cards?userId=1&name=${cardName}&balance=${val}`;
            await fetch(url, { method: 'POST' });
            Alert.alert("Succes", "Card creat!");
        } 
        else {
            if (action === 'ADD') {
                if (val <= 0) { Alert.alert("Eroare", "Introdu o sumă pozitivă."); setLoading(false); return; }
                await fetch(`${API_URL}/income?userId=1&cardId=${selectedCardId}&amount=${val}`, { method: 'POST' });
                Alert.alert("Succes", "Ai alimentat cardul!");
            } else {
                const currentCard = cards.find(c => c.id === selectedCardId);
                const currentBalance = currentCard ? currentCard.balance : 0; 
                let url = `${API_URL}/cards?userId=1&name=${cardName}&balance=${currentBalance}&cardId=${selectedCardId}`;
                await fetch(url, { method: 'POST' });
                Alert.alert("Succes", "Nume modificat!");
            }
        }
        fetchCards();
        clearForm();
    } catch (error) { Alert.alert("Eroare", "Nu s-a putut salva."); }
    finally { setLoading(false); }
  };

  const handleSpend = async () => {
      if (!amount || !selectedCategory) { Alert.alert("Eroare", "Alege suma și categoria."); return; }
      setLoading(true);
      try {
          const val = getAmountValue();
          if (val === "INVALID" || !val) { Alert.alert("Eroare", "Suma invalidă."); setLoading(false); return; }

          const url = `${API_URL}/expense?userId=1&cardId=${selectedCardId}&amount=${val}&category=${selectedCategory}`;
          const response = await fetch(url, { method: 'POST' });
          if (response.ok) { Alert.alert("Succes", `Ai cheltuit ${val} RON pe ${selectedCategory}!`); fetchCards(); clearForm(); } 
          else { Alert.alert("Refuzat", "Fonduri insuficiente pe acest card!"); }
      } catch (error) { Alert.alert("Eroare", "Ceva nu a mers."); }
      finally { setLoading(false); }
  };

  const handleDelete = (id) => {
      Alert.alert(
          "Ștergere Card",
          "Ești sigur?",
          [
              { text: "Anulează", style: "cancel" },
              { text: "Șterge", style: "destructive", onPress: async () => {
                  try {
                      await fetch(`${API_URL}/cards/${id}`, { method: 'DELETE' });
                      fetchCards();
                      if (selectedCardId === id) clearForm();
                  } catch (error) { Alert.alert("Eroare", "Nu s-a putut sterge."); }
              }}
          ]
      );
  };

  const displayedCards = (() => {
      if (!isKeyboardVisible) return cards;
      if (selectedCardId) return cards.filter(c => c.id === selectedCardId);
      return [];
  })();

  const renderCardItem = ({ item }) => (
    <View style={[styles.cardItem, selectedCardId === item.id && styles.cardItemSelected]}>
        <TouchableOpacity style={styles.cardInfoSection} onPress={() => handleSelectCard(item)}>
            <View style={[styles.iconBox, {backgroundColor: selectedCardId === item.id ? '#059669' : '#e5e7eb'}]}>
                <Ionicons name="card" size={20} color={selectedCardId === item.id ? 'white' : 'gray'} />
            </View>
            <View>
                <Text style={styles.cardName}>{item.name || "Card"}</Text>
                <Text style={styles.cardBalance}>{(Number(item.balance) || 0).toFixed(2)} RON</Text>
            </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteButton} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Ionicons name="trash-outline" size={22} color="#ef4444" />
        </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"} 
            style={{flex: 1}}
        >
            <View style={styles.contentWrapper}>
                
                {!isKeyboardVisible && (
                    <View style={styles.headerArea}>
                        <Text style={styles.headerTitle}>Portofelul Meu</Text>
                    </View>
                )}

                {/* --- ZONA 1: LISTA --- */}
                <View style={[styles.listArea, isKeyboardVisible ? styles.listAreaCollapsed : styles.listAreaExpanded]}>
                    {(cards.length === 0 && !isKeyboardVisible) ? (
                        <View style={{alignItems:'center', justifyContent:'center', height:'100%'}}>
                             <Ionicons name="card-outline" size={40} color="#d1d5db" />
                             <Text style={{color:'gray', fontStyle:'italic', marginTop: 10}}>Listă goală.</Text>
                        </View>
                    ) : (
                        <FlatList 
                            data={displayedCards} 
                            keyExtractor={item => String(item.id)} 
                            renderItem={renderCardItem}
                            showsVerticalScrollIndicator={true}
                            contentContainerStyle={{paddingBottom: 10}}
                        />
                    )}
                </View>

                {/* --- ZONA 2: FORMULAR --- */}
                <View style={styles.formArea}>
                    <View style={styles.formCard}>
                        {selectedCardId && (
                            <View style={styles.tabs}>
                                <TouchableOpacity onPress={() => setMode('EDIT')} style={[styles.tab, mode === 'EDIT' && styles.activeTab]}>
                                    <Text style={[styles.tabText, mode === 'EDIT' && {color:'#059669'}]}>Administrare</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => setMode('SPEND')} style={[styles.tab, mode === 'SPEND' && styles.activeTab]}>
                                    <Text style={[styles.tabText, mode === 'SPEND' && {color:'#ef4444'}]}>Cheltuie</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                        <Text style={styles.formTitle}>
                            {!selectedCardId ? "Adaugă Card Nou" : (mode === 'EDIT' ? "Modifică / Alimentează" : "Înregistrează Cheltuială")}
                        </Text>

                        {mode === 'EDIT' && (
                            <TextInput style={styles.input} placeholder="Nume Card (ex: Revolut)" value={cardName} onChangeText={setCardName} />
                        )}

                        <View style={styles.row}>
                            <Text style={{fontSize: 20, fontWeight:'bold', marginRight: 10}}>RON</Text>
                            <TextInput style={[styles.input, {flex:1}]} placeholder="0.00" keyboardType="numbers-and-punctuation" value={amount} onChangeText={setAmount} />
                        </View>

                        {mode === 'SPEND' && (
                            <View style={{marginBottom: 15}}>
                                <Text style={{color:'#6b7280', marginBottom:5, fontSize:12}}>Alege Categoria:</Text>
                                <ScrollView 
                                    horizontal 
                                    showsHorizontalScrollIndicator={false}
                                    keyboardShouldPersistTaps="always"
                                >
                                    {CATEGORIES.map(cat => (
                                        <TouchableOpacity key={cat} style={[styles.catChip, selectedCategory === cat && {backgroundColor:'#ef4444', borderColor:'#ef4444'}]} onPress={() => setSelectedCategory(cat)}>
                                            <Text style={[styles.catText, selectedCategory === cat && {color:'white'}]}>{cat}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        )}

                        <View style={styles.rowBtn}>
                            
                            {/* AICI ESTE FIX-UL: Butonul X apare DOAR daca e tastatura sus sau avem card selectat */}
                            {(isKeyboardVisible || selectedCardId) && (
                                <TouchableOpacity style={styles.cancelBtn} onPress={clearForm}>
                                    <Ionicons name="close-circle-outline" size={32} color="#9ca3af" />
                                </TouchableOpacity>
                            )}

                            {mode === 'EDIT' ? (
                                <>
                                    {selectedCardId && (
                                        <TouchableOpacity style={styles.secondaryBtn} onPress={() => handleSaveCard('SET')}>
                                            <Text style={{color:'#4b5563'}}>Salvează Nume</Text>
                                        </TouchableOpacity>
                                    )}
                                    <TouchableOpacity style={styles.saveButton} onPress={() => handleSaveCard(selectedCardId ? 'ADD' : 'SET')} disabled={loading}>
                                        <Text style={styles.saveText}>{selectedCardId ? "Alimentează" : "Creează Card"}</Text>
                                    </TouchableOpacity>
                                </>
                            ) : (
                                <TouchableOpacity style={[styles.saveButton, {backgroundColor:'#ef4444', flex:1}]} onPress={handleSpend} disabled={loading}>
                                    <Text style={styles.saveText}>Confirmă Plată</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                </View>

            </View>
        </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  contentWrapper: { flex: 1, paddingHorizontal: 20 },
  headerArea: { paddingTop: 50, paddingBottom: 10 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#1f2937' },
  listAreaExpanded: { height: '25%' },
  listAreaCollapsed: { height: 'auto', flexGrow: 0, marginTop: 40, marginBottom: 10 },
  listArea: { width: '100%' },
  formArea: { flex: 1, justifyContent: 'flex-start', paddingTop: 20 },
  formCard: { backgroundColor:'white', padding: 20, borderRadius: 24, elevation: 5, shadowColor:'#000', shadowOpacity:0.1, shadowRadius:10 },
  cardItem: { 
      flexDirection:'row', justifyContent:'space-between', alignItems:'center', 
      backgroundColor:'white', borderRadius: 16, marginBottom: 10, 
      elevation: 2, height: 70, 
      shadowColor:'#000', shadowOpacity:0.05, shadowRadius:5 
  },
  cardItemSelected: { borderWidth: 2, borderColor: '#059669', backgroundColor:'#f0fdf4' },
  cardInfoSection: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 15 },
  deleteButton: { paddingHorizontal: 15, height: '100%', justifyContent: 'center', borderLeftWidth:1, borderColor:'#f3f4f6' },
  iconBox: { width: 40, height: 40, borderRadius: 10, justifyContent:'center', alignItems:'center', marginRight: 15, backgroundColor: '#f3f4f6' },
  cardName: { fontWeight:'bold', fontSize: 16, color:'#1f2937' },
  cardBalance: { color: '#059669', fontWeight: 'bold', fontSize: 14 },
  formTitle: { fontSize: 18, fontWeight:'bold', marginBottom: 15, color:'#1f2937' },
  input: { borderBottomWidth: 1, borderColor:'#e5e7eb', paddingVertical: 8, fontSize: 16, marginBottom: 15 },
  row: { flexDirection: 'row', alignItems:'center', marginBottom: 15 },
  rowBtn: { flexDirection: 'row', justifyContent:'flex-end', alignItems:'center', gap: 15 },
  tabs: { flexDirection:'row', marginBottom: 15, borderBottomWidth:1, borderColor:'#e5e7eb' },
  tab: { paddingVertical: 8, marginRight: 20 },
  activeTab: { borderBottomWidth: 2, borderColor: '#1f2937' },
  tabText: { fontWeight:'bold', color:'gray', fontSize: 14 },
  catChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor:'#e5e7eb', marginRight: 8, backgroundColor:'#f9fafb' },
  catText: { fontSize: 12, fontWeight:'600', color:'#374151' },
  cancelBtn: { padding: 5 },
  secondaryBtn: { paddingVertical: 12, paddingHorizontal: 15, backgroundColor:'#f3f4f6', borderRadius: 12 },
  saveButton: { backgroundColor: '#1f2937', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12 },
  saveText: { color: 'white', fontWeight: 'bold', fontSize: 14 }
});