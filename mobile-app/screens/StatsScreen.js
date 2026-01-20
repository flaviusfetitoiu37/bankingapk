import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView, Dimensions, RefreshControl } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

// Culori putin mai vibrante pentru a semana cu imaginea
const CHART_COLORS = [
  '#FF6B6B', // Rosu coral
  '#FFD93D', // Galben intens
  '#6BCB77', // Verde crud
  '#4D96FF', // Albastru azur
  '#9A67EA', // Mov
  '#FF9BD2', // Roz
  '#4ECCA3', // Turcoaz
];

const screenWidth = Dimensions.get("window").width;

export default function StatsScreen() {
  const [chartData, setChartData] = useState([]);
  const [totalExpense, setTotalExpense] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const API_URL = 'http://192.168.101.70:8080/api'; 

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_URL}/stats?userId=1`);
      if (response.ok) {
        const data = await response.json();
        
        let formattedData = [];
        let total = 0;
        let colorIndex = 0;

        for (const [category, amount] of Object.entries(data)) {
            if (amount > 0) { 
                formattedData.push({
                    name: category,
                    amount: amount,
                    color: CHART_COLORS[colorIndex % CHART_COLORS.length],
                    legendFontColor: "#7F7F7F",
                    legendFontSize: 14
                });
                total += amount;
                colorIndex++;
            }
        }
        
        formattedData.sort((a, b) => b.amount - a.amount);

        setTotalExpense(total);
        setChartData(formattedData);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  return (
    <SafeAreaView style={styles.container}>
      
      <ScrollView 
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.header}>
            <Text style={styles.title}>Statistici Cheltuieli</Text>
        </View>

        {chartData.length === 0 ? (
             <View style={styles.emptyContainer}>
                 <Ionicons name="pie-chart-outline" size={60} color="#d1d5db" />
                 <Text style={styles.emptyText}>Nu există cheltuieli înregistrate.</Text>
             </View>
        ) : (
            <>
                {/* ZONA GRAFICULUI */}
                <View style={styles.chartContainer}>
                    <PieChart
                        data={chartData.map(item => ({
                            name: item.name,
                            population: item.amount,
                            color: item.color,
                            legendFontColor: "#374151",
                            legendFontSize: 12
                        }))}
                        width={screenWidth} 
                        height={240} // Am marit putin inaltimea
                        chartConfig={{
                            backgroundColor: "#ffffff",
                            backgroundGradientFrom: "#ffffff",
                            backgroundGradientTo: "#ffffff",
                            color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                        }}
                        accessor={"population"}
                        backgroundColor={"transparent"}
                        paddingLeft={"0"} 
                        center={[screenWidth / 4, 0]} 
                        absolute 
                        hasLegend={false} 

                        // --- AICI ESTE MODIFICAREA CHEIE ---
                        // innerRadius creeaza gaura din mijloc (Donut Chart)
                        innerRadius={80} 
                        // ----------------------------------
                    />
                    
                    {/* Totalul ramane dedesubt */}
                    <View style={styles.totalContainer}>
                        <Text style={styles.totalLabel}>Total Cheltuieli</Text>
                        <Text style={styles.totalAmount}>{totalExpense.toFixed(2)} RON</Text>
                    </View>
                </View>

                {/* LISTA CATEGORII */}
                <View style={styles.listContainer}>
                    <Text style={styles.sectionTitle}>Detalii pe Categorii</Text>
                    
                    {chartData.map((item, index) => {
                        const percent = ((item.amount / totalExpense) * 100).toFixed(1);
                        return (
                            <View key={index} style={styles.listItem}>
                                <View style={{flexDirection:'row', alignItems:'center'}}>
                                    <View style={[styles.colorDot, {backgroundColor: item.color}]} />
                                    <Text style={styles.catName}>{item.name}</Text>
                                </View>
                                
                                <View style={{alignItems:'flex-end'}}>
                                    <Text style={styles.amount}>{item.amount.toFixed(2)} RON</Text>
                                    <Text style={styles.percent}>{percent}%</Text>
                                </View>
                            </View>
                        );
                    })}
                </View>
            </>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6', paddingTop: 40 },
  header: { paddingHorizontal: 20, marginBottom: 10 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1f2937' },
  
  chartContainer: { alignItems: 'center', justifyContent:'center', marginBottom: 30, marginTop: 10 },
  
  // Stiluri noi pentru totalul de sub grafic
  totalContainer: { alignItems: 'center', marginTop: -20 },
  totalLabel: { fontSize: 14, color: '#6b7280', marginBottom: 5 },
  totalAmount: { fontSize: 22, fontWeight: 'bold', color: '#1f2937' },

  listContainer: { paddingHorizontal: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#4b5563', marginBottom: 15 },
  
  listItem: { 
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 10,
      elevation: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5
  },
  colorDot: { width: 12, height: 12, borderRadius: 6, marginRight: 10 },
  catName: { fontSize: 16, fontWeight: '600', color: '#1f2937' },
  amount: { fontSize: 16, fontWeight: 'bold', color: '#1f2937' },
  percent: { fontSize: 12, color: '#6b7280' },

  emptyContainer: { alignItems:'center', marginTop: 100 },
  emptyText: { color: '#9ca3af', marginTop: 10, fontSize: 16 }
});