import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { StaticScreenProps } from "@react-navigation/native";
import { AppInput } from "../../components/AppInput";
import { PrimaryButton } from "../../components/PrimaryButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Colors } from "../../constants/Colors";
import { resetPassword } from "../../network/services/AuthService";

type Props = StaticScreenProps<{
  email: string;
  code: string;
}>;

export function CreatePasswordScreen({ route }: Props) {
  const navigation = useNavigation();
  const { email, code } = route.params;
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [isShowConfirmPassword, setIsShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleResetPassword = async () => {
    if (password !== confirmPassword) {
      setErrorMessage("Password does not match");
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");

      await resetPassword({
        email,
        code,
        password,
        password_confirmation: confirmPassword,
      });
      navigation.navigate("Login");
    } catch (error) {
      console.log("reset password error", error);
      setErrorMessage("Reset password failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="" />
      <View style={styles.hero}>
        <Text style={styles.title}>Create New Password</Text>
        <Text style={styles.subtitle}>Enter your new password</Text>
      </View>
      <AppInput
        label="New Password"
        placeholder="New Password"
        secureTextEntry={!isShowPassword}
        value={password}
        onChangeText={setPassword}
        rightIcon={
          <Pressable onPress={() => setIsShowPassword(!isShowPassword)}>
            <Ionicons
              name={isShowPassword ? "eye" : "eye-off"}
              size={28}
              color={Colors.muted}
            />
          </Pressable>
        }
      />
      <AppInput
        label="Confirm Password"
        placeholder="Confirm Password"
        secureTextEntry={!isShowConfirmPassword}
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        rightIcon={
          <Pressable onPress={() => setIsShowConfirmPassword(!isShowConfirmPassword)}>
            <Ionicons
              name={isShowConfirmPassword ? "eye" : "eye-off"}
              size={28}
              color={Colors.muted}
            />
          </Pressable>
        }
      />
      <View style={styles.button}>
        {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
        <PrimaryButton title="Reset" onPress={handleResetPassword} />
        {isLoading ? <ActivityIndicator style={styles.loading} color={Colors.cyan} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 28,
  },
  hero: {
    marginTop: 104,
    marginBottom: 92,
  },
  title: {
    color: Colors.text,
    fontSize: 38,
    fontWeight: "800",
    textAlign: "center",
  },
  subtitle: {
    color: Colors.muted,
    fontSize: 23,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 34,
  },
  button: {
    marginTop: 52,
  },
  error: {
    color: Colors.red,
    textAlign: "center",
    marginBottom: 16,
  },
  loading: {
    marginTop: 16,
  },
});
