import React, { useState, useCallback, useRef } from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, ScrollView, Alert, RefreshControl, FlatList, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 
import { useFocusEffect } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [income, setIncome] = useState(0);
  const [expense, setExpense] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [cards, setCards] = useState([]);
  const [activeCardId, setActiveCardId] = useState(null);
  
  const [refreshing, setRefreshing] = useState(false);
  const flatListRef = useRef(null);

  const API_URL = 'http://192.168.101.70:8080/api'; 

  const fetchDashboardData = async () => {
    try {
      // 1. Luam Cardurile
      const resCards = await fetch(`${API_URL}/cards?userId=1`);
      if (resCards.ok) {
          const cardsData = await resCards.json();
          setCards(cardsData);

          // Daca NU avem carduri, resetam totul si iesim
          if (cardsData.length === 0) {
              setIncome(0);
              setExpense(0);
              setTransactions([]);
              setActiveCardId(null);
              return; 
          }

          // Daca avem carduri, decidem care e activ
          let targetId = activeCardId;
          // Daca cardul activ nu mai exista in lista noua, il luam pe primul
          if (!targetId || !cardsData.find(c => c.id === targetId)) {
              targetId = cardsData[0].id;
              setActiveCardId(targetId);
          }

          // 2. Luam datele pentru cardul TINTA
          const queryParam = `&cardId=${targetId}`;

          const resIncome = await fetch(`${API_URL}/income-total?userId=1${queryParam}`);
          if (resIncome.ok) setIncome(await resIncome.json());

          const resExpense = await fetch(`${API_URL}/expense-total?userId=1${queryParam}`);
          if (resExpense.ok) setExpense(await resExpense.json());

          const resTrans = await fetch(`${API_URL}/transactions?userId=1${queryParam}`);
          if (resTrans.ok) {
              let data = await resTrans.json();
              setTransactions(data.reverse()); 
          }
      }
    } catch (error) { console.log("Eroare conexiune:", error); } 
    finally { setRefreshing(false); }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, [activeCardId]) 
  );

  const onRefresh = () => { setRefreshing(true); fetchDashboardData(); };

  const handleScroll = (event) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / width);
    if (cards[index] && cards[index].id !== activeCardId) {
        setActiveCardId(cards[index].id);
    }
  };

  const handleNotificationPress = () => {
      Alert.alert("Notificări", "Nu ai notificări noi.");
  };

  const handleDeleteTransaction = (transaction) => {
      Alert.alert(
          "Alege cum vrei să ștergi:",
          "",
          [
              { text: "Anulează", style: "cancel" },
              { text: "Șterge din listă", onPress: () => deleteRequest(transaction.id, false) },
              { text: "Returnează banii", onPress: () => deleteRequest(transaction.id, true) }
          ]
      );
  };

  const deleteRequest = async (id, refund) => {
    try {
        const response = await fetch(`${API_URL}/transactions/${id}?refund=${refund}`, { method: 'DELETE' });
        if(response.ok) { fetchDashboardData(); Alert.alert("Succes", "Tranzacție eliminată."); }
        else { Alert.alert("Eroare", "Serverul nu a putut șterge."); }
    } catch (e) { Alert.alert("Eroare", "Problema de conexiune."); }
  };

  const renderCardItem = ({ item }) => (
      <View style={styles.cardSlide}>
          <View style={styles.cardInner}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>{item.name}</Text>
                    <Ionicons name="card-outline" size={24} color="rgba(255,255,255,0.8)" />
                </View>
                <Text style={styles.cardAmount}>
                    {(Number(item.balance) || 0).toFixed(2)} RON
                </Text>
                <View style={styles.trendContainer}>
                    <View style={styles.trendBadge}><Text style={styles.trendText}>Activ</Text></View>
                </View>
          </View>
      </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Salut,</Text>
            <Text style={styles.username}>Flavius Fetițoiu</Text>
          </View>
          
          {/* AICI AM MODIFICAT: Am pus TouchableOpacity in jurul iconitei */}
          <TouchableOpacity onPress={handleNotificationPress} style={styles.notifButton}>
             <Ionicons name="notifications-outline" size={24} color="black" />
          </TouchableOpacity>
        </View>

        {/* --- CAROUSEL DE CARDURI --- */}
        <View style={{height: 180, marginBottom: 20}}>
            {cards.length === 0 ? (
                <View style={[styles.cardSlide, {width: width - 40, marginLeft: 20}]}>
                     <View style={[styles.cardInner, {backgroundColor:'#9ca3af'}]}>
                         <Text style={{color:'white', fontSize: 18, fontWeight:'bold'}}>Portofel Gol</Text>
                         <Text style={{color:'white', marginTop:10}}>Adaugă un card din meniul Wallet.</Text>
                     </View>
                </View>
            ) : (
                <FlatList 
                    ref={flatListRef}
                    data={cards}
                    renderItem={renderCardItem}
                    keyExtractor={item => String(item.id)}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    snapToAlignment="center"
                    decelerationRate="fast"
                    onMomentumScrollEnd={handleScroll}
                    contentContainerStyle={{ paddingHorizontal: 10 }}
                />
            )}
        </View>

        {/* BULINELE DE PAGINA */}
        {cards.length > 0 && (
            <View style={{flexDirection:'row', justifyContent:'center', marginBottom: 20}}>
                {cards.map((card, i) => (
                    <View key={i} style={{
                        width: 8, height: 8, borderRadius: 4, marginHorizontal: 4,
                        backgroundColor: activeCardId === card.id ? '#059669' : '#d1d5db'
                    }} />
                ))}
            </View>
        )}

        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.iconCircleDown}><Ionicons name="arrow-down" size={20} color="#059669" /></View>
            <Text style={styles.actionLabel}>Venituri</Text>
            <Text style={styles.incomeText}>+{(Number(income) || 0).toFixed(2)}</Text> 
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
             <View style={styles.iconCircleUp}><Ionicons name="arrow-up" size={20} color="#ef4444" /></View>
            <Text style={styles.actionLabel}>Cheltuieli</Text>
            <Text style={styles.expenseText}>-{(Number(expense) || 0).toFixed(2)}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Tranzacții {cards.length > 0 ? "" : "(Indisponibil)"}</Text>
            {cards.length > 0 && (
                <TouchableOpacity onPress={() => navigation.navigate('Stats')}><Text style={styles.viewAll}>Vezi Grafic</Text></TouchableOpacity>
            )}
        </View>

        <View>
            {transactions.length === 0 ? (
                <View style={{alignItems:'center', marginTop: 20}}>
                    <Text style={{color:'#9ca3af'}}>
                        {cards.length === 0 ? "Adaugă un card pentru a începe." : "Nicio tranzacție pe acest card."}
                    </Text>
                </View>
            ) : (
                transactions.map((item, index) => {
                    const isIncome = item.type === 'INCOME';
                    return (
                        <TouchableOpacity 
                            key={index} 
                            style={styles.transactionItem}
                            onLongPress={() => handleDeleteTransaction(item)}
                            delayLongPress={500}
                        >
                            <View style={[styles.tIcon, { backgroundColor: isIncome ? '#d1fae5' : '#fee2e2' }]}>
                                <Ionicons name={isIncome ? "wallet" : "cart"} size={22} color={isIncome ? "#059669" : "#ef4444"} />
                            </View>
                            
                            <View style={styles.tDetails}>
                                <Text style={styles.tTitle}>{item.category || (isIncome ? "Alimentare" : "Cheltuială")}</Text>
                                <Text style={styles.tDate}>{item.date || "Astăzi"}</Text>
                            </View>

                            <Text style={[styles.tAmount, { color: isIncome ? '#059669' : '#ef4444' }]}>
                                {isIncome ? "+" : "-"}{(Number(item.amount) || 0).toFixed(2)} RON
                            </Text>
                        </TouchableOpacity>
                    );
                })
            )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6', paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, alignItems: 'center', paddingHorizontal: 20 },
  greeting: { fontSize: 14, color: '#6b7280' },
  username: { fontSize: 20, fontWeight: 'bold', color: '#1f2937' },
  
  // Stil buton notificare
  notifButton: { padding: 5 },

  cardSlide: { width: width - 40, marginHorizontal: 10 }, 
  cardInner: { backgroundColor: '#059669', borderRadius: 24, padding: 25, height: 160, justifyContent:'center', shadowColor: '#059669', shadowOpacity: 0.3, shadowRadius: 10, elevation: 8 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: 'rgba(255,255,255,0.8)', fontSize: 18, fontWeight:'bold' },
  cardAmount: { color: 'white', fontSize: 32, fontWeight: 'bold', marginVertical: 10 },
  trendContainer: { flexDirection: 'row', alignItems: 'center' },
  trendBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  trendText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
  
  actionsContainer: { flexDirection: 'row', justifyContent: 'space-between', gap: 15, marginBottom: 25, paddingHorizontal: 20 },
  actionButton: { flex: 1, backgroundColor: 'white', padding: 15, borderRadius: 20, alignItems: 'flex-start', elevation: 2 },
  iconCircleDown: { width: 35, height: 35, borderRadius: 17.5, backgroundColor: '#d1fae5', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  iconCircleUp: { width: 35, height: 35, borderRadius: 17.5, backgroundColor: '#fee2e2', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  actionLabel: { color: '#6b7280', fontSize: 12 },
  incomeText: { color: '#059669', fontWeight: 'bold', fontSize: 18, marginTop: 2 },
  expenseText: { color: '#ef4444', fontWeight: 'bold', fontSize: 18, marginTop: 2 },
  
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingHorizontal: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1f2937' },
  viewAll: { color: '#059669', fontWeight: '600' },
  
  transactionItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 15, borderRadius: 18, marginBottom: 10, elevation: 1, marginHorizontal: 20 },
  tIcon: { width: 45, height: 45, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 15 },
  tDetails: { flex: 1 },
  tTitle: { fontWeight: 'bold', fontSize: 15, color: '#1f2937' },
  tDate: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  tAmount: { fontWeight: 'bold', fontSize: 15 },
});