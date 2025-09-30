import React, { useState, useContext, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ImageBackground,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../screen/ThemeContext";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "@react-navigation/native";
import api from "../../../services/api";
import { BikeContext } from "../../context/BikeContext";

export default function VerMotosScreen() {
  const { isDark } = useContext(ThemeContext);
  const { bikes: bikesContext } = useContext(BikeContext);
  const [bikes, setBikes] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(null);

  const carregarMotos = async () => {
    try {
      const response = await api.get("/moto");
      const unicas = response.data.filter(
        (m, i, arr) => arr.findIndex((x) => x.id === m.id) === i
      );
    
      const mescladas = unicas.map((apiMoto) => {
        const contextoMoto = bikesContext.find((b) => b.id === apiMoto.id);
        return { ...apiMoto, ...contextoMoto };
      });

      setBikes(mescladas);
    } catch (error) {
      console.error("Erro ao carregar motos:", error);
      Alert.alert("Erro", "Não foi possível carregar as motos.");
    }
  };

  useFocusEffect(
    useCallback(() => {
      carregarMotos();
    }, [bikesContext]) 
  );

  const toggleExpand = (index) =>
    setExpandedIndex(expandedIndex === index ? null : index);

  const removerMoto = (id, placa) => {
    Alert.alert("Confirmar Exclusão", `Deseja realmente remover a moto de placa ${placa}?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/moto/${id}`);
            await carregarMotos();
            setExpandedIndex(null);
            Alert.alert("Sucesso", "Moto removida com sucesso!");
          } catch (error) {
            console.error("Erro ao remover moto:", error.response?.data || error.message);
            Alert.alert("Erro", "Não foi possível remover a moto.");
          }
        },
      },
    ]);
  };

  const renderItem = ({ item, index }) => (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: isDark ? "rgba(20,20,20,0.95)" : "rgba(245,245,245,0.95)",
          borderColor: isDark ? "#00FF00" : "#006400",
          shadowColor: isDark ? "#00FF00" : "#000",
        },
      ]}
      onPress={() => toggleExpand(index)}
      activeOpacity={0.8}
    >
      <View style={styles.placaRow}>
        <Text style={[styles.placa, { color: isDark ? "#fff" : "#006400" }]}>
          {item.placa || "SEM PLACA"}
        </Text>
        <Ionicons
          name={expandedIndex === index ? "chevron-up" : "chevron-down"}
          size={24}
          color={isDark ? "#fff" : "#006400"}
        />
      </View>

      {expandedIndex === index && (
        <View style={styles.details}>
          {["marca", "modelo", "placa", "chassi", "motor", "imeiIot", "rfid"].map(
            (field, i) => (
              <Text
                key={`${field}-${i}`}
                style={[styles.detailText, { color: isDark ? "#ccc" : "#333" }]}
              >
                {field.toUpperCase()}: {item[field] || "-"}
              </Text>
            )
          )}

          <View style={styles.buttonsRow}>
            <LinearGradient
              colors={isDark ? ["#cc0000", "#ff4444"] : ["#ff4444", "#ff6666"]}
              style={styles.buttonGradient}
            >
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => removerMoto(item.id, item.placa)}
              >
                <Ionicons name="trash-outline" size={20} color="#fff" />
                <Text style={styles.buttonText}>Excluir</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <ImageBackground
      source={require("../../../assets/motinho.png")}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <View
        style={[
          styles.overlay,
          {
            backgroundColor: isDark ? "rgba(0,0,0,0.85)" : "rgba(255,255,255,0.9)",
          },
        ]}
      >
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <Text style={[styles.title, { color: isDark ? "#00FF00" : "#006400" }]}>
          Motos Cadastradas
        </Text>

        <FlatList
          data={bikes}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: isDark ? "#999" : "#666" }]}>
              Nenhuma moto cadastrada ainda.
            </Text>
          }
        />
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, paddingTop: 50, paddingHorizontal: 20 },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  list: { paddingBottom: 20 },
  card: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  placaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  placa: { fontSize: 22, fontWeight: "bold" },
  details: { marginTop: 12 },
  detailText: { fontSize: 16, marginVertical: 2 },
  emptyText: { fontSize: 16, textAlign: "center", marginTop: 50 },
  buttonsRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 15 },
  buttonGradient: { flex: 1, marginHorizontal: 5, borderRadius: 25 },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    borderRadius: 25,
  },
  buttonText: { color: "#fff", marginLeft: 6, fontWeight: "bold", fontSize: 16 },
});
