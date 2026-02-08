import useTheme from "@/hooks/useTheme";
import {
  StatusBar,
  SafeAreaView,
  FlatList,
  View,
  Text,
  TouchableOpacity,
  Alert,
  TextInput,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useMutation, useQueries, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { createHomeStyles } from "@/assets/styles/home.style";
import Header from "@/components/Header";
import TodoInput from "@/components/TodoInput";
import { Doc, Id } from "@/convex/_generated/dataModel";
import EmptyState from "@/components/EmptyState";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import LoadingSpinner from "@/components/LoadingSpinner";

type Todo = Doc<"todos">;

type EditingState = {
  id: Id<"todos"> | null;
  text: string;
  isShow: boolean;
};

export default function Index() {
  const { colors } = useTheme();

  const styles = createHomeStyles(colors);

  const todos = useQuery(api.todos.getTodos);

  const [editing, seEditing] = useState<EditingState>({
    id: null,
    text: "",
    isShow: false,
  });
  const deleteTodo = useMutation(api.todos.deleteTodo);
  const toggleTodo = useMutation(api.todos.toggleTodo);
  const updateTodo = useMutation(api.todos.updateTodo);

  const isLoading = todos === undefined;

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const hadleDeleteToDo = (id: Id<"todos">) => {
    Alert.alert(
      "Delete Todo",
      "Are you sure you want to delete this todo?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteTodo({
              id,
            });
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleEditTodo = (item: Todo) => {
    seEditing((prev) => ({
      ...prev,
      text: item?.text,
      id: item._id,
      isShow: true,
    }));
  };

  const handleCancelTodo = () => {
    seEditing({
      id: null,
      isShow: false,
      text: "",
    });
  };

  const handleSaveTodo = async () => {
    if (!editing.id) return;
    try {
      await updateTodo({
        id: editing.id,
        text: editing.text,
      });
      seEditing({
        isShow: false,
        text: "",
        id: null,
      });
    } catch (error) {
      Alert.alert("");
    }
  };

  const renderTodoItem = ({ item }: { item: Todo }) => {
    return (
      <View style={styles.todoItemWrapper}>
        <LinearGradient
          colors={colors.gradients.surface}
          style={styles.todoItem}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.checkbox}
            onPress={() =>
              toggleTodo({
                id: item._id,
              })
            }
          >
            <LinearGradient
              colors={
                item.isCompleted
                  ? colors.gradients.success
                  : colors.gradients.muted
              }
              style={[
                styles.checkboxInner,
                {
                  borderColor: item?.isCompleted
                    ? "transparent"
                    : colors.border,
                },
              ]}
            >
              {item.isCompleted && (
                <Ionicons name="checkmark" color="#fff" size={18} />
              )}
            </LinearGradient>
          </TouchableOpacity>

          {editing.isShow && editing.id == item._id ? (
            <View style={styles.editContainer}>
              <TextInput
                placeholder="Edit your todo..."
                placeholderTextColor={colors.textMuted}
                value={editing.text}
                onChangeText={(value) =>
                  seEditing((prev) => ({ ...prev, text: value }))
                }
                style={styles.editInput}
                autoFocus
                multiline
              />
              <View style={styles.editButtons}>
                <TouchableOpacity activeOpacity={0.8} onPress={handleSaveTodo}>
                  <LinearGradient
                    colors={colors.gradients.success}
                    style={styles.editButton}
                  >
                    <Ionicons name="checkmark" size={16} color="#fff" />
                    <Text style={styles.editButtonText}>Save</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleCancelTodo}
                >
                  <LinearGradient
                    colors={colors.gradients.muted}
                    style={styles.editButton}
                  >
                    <Ionicons name="checkmark" size={16} color="#fff" />
                    <Text style={styles.editButtonText}>Cancel</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.todoTextContainer}>
              <Text
                style={[
                  styles.todoText,
                  item.isCompleted && {
                    textDecorationLine: "line-through",
                    color: colors.textMuted,
                    opacity: 0.6,
                  },
                ]}
              >
                {item.text}
              </Text>
              <View style={styles.todoActions}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => handleEditTodo(item)}
                >
                  <LinearGradient
                    colors={colors.gradients.warning}
                    style={styles.actionButton}
                  >
                    <Ionicons name="pencil" size={16} color="#fff" />
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => hadleDeleteToDo(item._id)}
                >
                  <LinearGradient
                    colors={colors.gradients.danger}
                    style={styles.actionButton}
                  >
                    <Ionicons name="trash" size={16} color="#fff" />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </LinearGradient>
      </View>
    );
  };

  return (
    <LinearGradient
      colors={colors.gradients.background}
      style={styles.container}
    >
      <StatusBar barStyle={colors.statusBarStyle} />

      <SafeAreaView style={styles.safeArea}>
        <Header />
        <TodoInput />
        <FlatList
          data={todos}
          style={styles.todoList}
          contentContainerStyle={styles.todoListContent}
          keyExtractor={(item) => item._id}
          renderItem={renderTodoItem}
          ListEmptyComponent={<EmptyState />}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}
