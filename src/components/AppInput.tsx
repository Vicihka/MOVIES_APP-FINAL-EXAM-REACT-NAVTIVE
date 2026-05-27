import { ReactNode } from "react";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { Colors } from "../constants/Colors";

type Props = TextInputProps & {
  label: string;
  rightIcon?: ReactNode;
  error?: string;
};

export function AppInput({ label, rightIcon, error, style, ...props }: Props) {
  return (
    <View style={styles.wrapper}>
      <View style={[styles.inputBox, error && styles.errorBox]}>
        <Text style={styles.label}>{label}</Text>
        <TextInput
          placeholderTextColor={Colors.muted}
          style={[styles.input, style]}
          {...props}
        />
        {rightIcon ? <View style={styles.icon}>{rightIcon}</View> : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 24,
  },
  inputBox: {
    height: 72,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: "center",
    paddingHorizontal: 22,
  },
  errorBox: {
    borderColor: Colors.red,
  },
  label: {
    position: "absolute",
    top: -14,
    left: 24,
    backgroundColor: Colors.background,
    color: Colors.text,
    fontSize: 18,
    paddingHorizontal: 8,
  },
  input: {
    color: Colors.text,
    fontSize: 19,
    paddingRight: 42,
  },
  icon: {
    position: "absolute",
    right: 24,
  },
  error: {
    color: Colors.red,
    fontSize: 16,
    marginLeft: 24,
    marginTop: 10,
  },
});
