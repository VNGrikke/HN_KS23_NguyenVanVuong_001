import React from "react";
import { StyleSheet, Text, View } from "react-native";

export default function profile() {
  return (
    <View style={styles.container}>
      <Text>Tài khoản</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
