import { router } from "expo-router";
import React, { use, useEffect, useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Picker } from "@react-native-picker/picker";
import FontAwesome from "@expo/vector-icons/FontAwesome";

import {
  Alert,
  Button,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";

export interface Todo {
  id: number;
  name: string;
  status: todoStatus;
}

export enum todoStatus {
  DANG_LAM,
  CHUA_LAM,
  HOAN_THANH,
}

const TODO_KEY = "abc1234";

export default function Todo() {
  const [todo, setTodo] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState<Todo>({
    id: Math.floor(Math.random() * 100000000),
    name: "",
    status: todoStatus.CHUA_LAM,
  });

  const [selectStatus, setSelectStatus] = useState();
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  useEffect(() => {
    (async () => {
      try {
        const todoStores = await AsyncStorage.getItem(TODO_KEY);
        if (todoStores) setTodo(JSON.parse(todoStores));
      } catch (error) {
        console.error("Error fetching contacts:", error);
      }
    })();
  }, []);

  const saveTodo = async (updatedTodo: Todo[]) => {
    try {
      await AsyncStorage.setItem(TODO_KEY, JSON.stringify(updatedTodo));
      setTodo(updatedTodo);
      resetForm();
    } catch (error) {
      console.error("Error saving contacts:", error);
    }
  };

  const resetForm = () => {
    setNewTodo({
      id: Math.floor(Math.random() * 100000000),
      name: "",
      status: todoStatus.CHUA_LAM,
    });
    setIsEditMode(false);
    setIsFormVisible(false);
  };

  const handleSave = () => {
    if (!newTodo.name) {
      Alert.alert("Tên công việc ko được để trống!!");
      return;
    }
    const todoToSave = {
      ...newTodo,
      status: selectStatus !== undefined ? selectStatus : todoStatus.CHUA_LAM,
    };
    saveTodo([...todo, todoToSave]);
  };

  const handleEdit = () => {
    const updatedTodo = todo.map((item) =>
      item.id === newTodo.id ? { ...item, ...newTodo } : item
    );
    saveTodo(updatedTodo);
  };

  const handleDelete = (idDelete: any) => {
    const filteredTodo = todo.filter((id) => idDelete === id);
    Alert.alert("Xác nhận", "Bạn có chắc muốn xóa công việc này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => saveTodo(filteredTodo),
      },
    ]);
  };

  const openEditForm = (Item: Todo) => {
    setIsEditMode(true);
    setNewTodo(Item);
    setIsFormVisible(true);
  };

  const renderItem = ({ item }: { item: Todo }) => (
    <View style={styles.item}>
      <View>
        <Text>{item.name}</Text>
        {item.status === todoStatus.CHUA_LAM ? (
          <Text>Chưa làm</Text>
        ) : item.status === todoStatus.DANG_LAM ? (
          <Text>Đang làm</Text>
        ) : (
          <Text>Hoàn thành</Text>
        )}
      </View>

      <View>
        <TouchableOpacity onPress={() => handleDelete(item.id)}>
          <FontAwesome name="trash" size={24} color="red" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => openEditForm(item)}>
          <FontAwesome name="pencil" size={24} color="orange" />
        </TouchableOpacity>
      </View>
    </View>
  );
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Công việc</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setIsFormVisible(true)}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>
      {todo.length === 0 ? (
        <Text>Danh sách công việc trống</Text>
      ) : (
        <FlatList
          data={todo}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
        />
      )}
      <Modal visible={isFormVisible} animationType="slide">
        <View style={styles.headerModel}>
          <Text>{isEditMode ? "Sửa liên hệ" : "Thêm liên hệ mới"}</Text>
          <Button title="Đóng" onPress={resetForm} />
        </View>
        <View style={{ padding: 10, width: "100%" }}>
          <TextInput
            style={styles.input}
            placeholder="Tên"
            value={newTodo.name}
            onChangeText={(name) => setNewTodo({ ...newTodo, name })}
          />
          <Picker
            selectedValue={selectStatus}
            onValueChange={(itemValue, itemIndex) => setSelectStatus(itemValue)}
          >
            <Picker.Item label="Chưa làm" value={todoStatus.CHUA_LAM} />
            <Picker.Item label="Đang làm" value={todoStatus.DANG_LAM} />
            <Picker.Item label="Hoàn thành" value={todoStatus.HOAN_THANH} />
          </Picker>

          {isEditMode ? (
            <>
              <Button title="Lưu thay đổi" onPress={handleEdit} />
            </>
          ) : (
            <Button title="Lưu" onPress={handleSave} />
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  addButton: {
    backgroundColor: "#007AFF",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerModel: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    backgroundColor: "#fff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    marginVertical: 8,
    padding: 8,
  },
  item: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 8,
  },
});
