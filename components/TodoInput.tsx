import { createHomeStyles } from "@/assets/styles/home.style";
import { api } from "@/convex/_generated/api";
import useTheme from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import { useMutation } from "convex/react";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Alert, TextInput, TouchableOpacity, View } from "react-native";

export default function TodoInput() {
  const { colors } = useTheme();
  const styles = createHomeStyles(colors);
  const [newTodo, setNewTodo] = useState("");

  const addTodo = useMutation(api.todos.addTodo);

  const handleAddTodo = () => {
    try {
      addTodo({
        text: newTodo,
      });
      setNewTodo("");
    } catch (error) {
      Alert.alert("Error", "Failed to add todo");
    }
  };

  return (
    <View style={styles.inputSection}>
      <View style={styles.inputWrapper}>
        <TextInput
          value={newTodo}
          onChangeText={setNewTodo}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          placeholder="What needs to be done?"
        />
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={!newTodo.trim()}
          onPress={handleAddTodo}
        >
          <LinearGradient
            colors={
              newTodo.trim() ? colors.gradients.primary : colors.gradients.muted
            }
            style={[
              styles.addButton,
              !newTodo.trim() && styles.addButtonDisabled,
            ]}
          >
            <Ionicons name="add" size={24} color="#ffffff" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}
