import { Pressable, StyleSheet, Text } from "react-native";
import { Colors } from "../constants/Colors";

type Props = {
  title: string;
  onPress: () => void;
  outline?: boolean;
};

export function PrimaryButton({ title, onPress, outline = false }: Props) {
  return (
    <Pressable
      style={[styles.button, outline ? styles.outline : styles.filled]}
      onPress={onPress}
    >
      <Text style={[styles.text, outline && styles.outlineText]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  filled: {
    backgroundColor: Colors.cyan,
  },
  outline: {
    borderWidth: 1,
    borderColor: Colors.cyan,
  },
  text: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: "600",
  },
  outlineText: {
    color: Colors.cyan,
  },
});
