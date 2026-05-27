import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { AppInput } from "../../components/AppInput";
import { PrimaryButton } from "../../components/PrimaryButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Colors } from "../../constants/Colors";
import { updatePassword } from "../../network/services/AuthService";
import { getToken } from "../../network/services/TokenService";

export function ChangePasswordScreen() {
  const navigation = useNavigation();
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isShowCurrent, setIsShowCurrent] = useState(false);
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [isShowConfirm, setIsShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChangePassword = async () => {
    if (password !== confirmPassword) {
      setErrorMessage("Password does not match");
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");

      const token = await getToken();

      if (!token) {
        setErrorMessage("Please login first");
        return;
      }

      await updatePassword(token, {
        current_password: currentPassword,
        password,
        password_confirmation: confirmPassword,
      });
      navigation.navigate("Profile");
    } catch (error) {
      console.log("change password error", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Change password failed",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="" />
      <View style={styles.hero}>
        <Text style={styles.title}>Change Password</Text>
        <Text style={styles.subtitle}>Enter your current password</Text>
      </View>
      <AppInput
        label="Current Password"
        placeholder="Current Password"
        secureTextEntry={!isShowCurrent}
        value={currentPassword}
        onChangeText={setCurrentPassword}
        rightIcon={
          <Pressable onPress={() => setIsShowCurrent(!isShowCurrent)}>
            <Ionicons
              name={isShowCurrent ? "eye" : "eye-off"}
              size={28}
              color={Colors.muted}
            />
          </Pressable>
        }
      />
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
        secureTextEntry={!isShowConfirm}
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        rightIcon={
          <Pressable onPress={() => setIsShowConfirm(!isShowConfirm)}>
            <Ionicons
              name={isShowConfirm ? "eye" : "eye-off"}
              size={28}
              color={Colors.muted}
            />
          </Pressable>
        }
      />
      <View style={styles.button}>
        {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
        <PrimaryButton title="Save" onPress={handleChangePassword} />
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
    marginBottom: 72,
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
