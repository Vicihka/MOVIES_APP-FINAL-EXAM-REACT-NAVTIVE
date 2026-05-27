import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { Colors } from "../constants/Colors";

type Props = {
  title: string;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
};

export function ScreenHeader({ title, rightIcon, onRightPress }: Props) {
  const navigation = useNavigation();

  return (
    <View style={styles.header}>
      <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="chevron-back" size={30} color={Colors.text} />
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.rightBox}>
        {rightIcon ? (
          <Pressable style={styles.rightButton} onPress={onRightPress}>
            <Ionicons name={rightIcon} size={24} color={Colors.text} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 92,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: "700",
  },
  rightBox: {
    width: 52,
    alignItems: "center",
  },
  rightButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
