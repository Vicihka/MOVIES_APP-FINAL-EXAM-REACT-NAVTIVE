import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { AppInput } from "../../components/AppInput";
import { PrimaryButton } from "../../components/PrimaryButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Colors } from "../../constants/Colors";
import { sendResetPasswordCode } from "../../network/services/AuthService";

export function ResetPasswordScreen() {
  const navigation = useNavigation();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSendCode = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");
      await sendResetPasswordCode({ email });
      navigation.navigate("Verification", {
        email,
        type: "reset",
      });
    } catch (error) {
      console.log("send code error", error);
      setErrorMessage("Cannot send reset code");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="" />
      <View style={styles.hero}>
        <Text style={styles.title}>Reset Password</Text>
        <Text style={styles.subtitle}>Recover your account password</Text>
      </View>
      <AppInput
        label="Email Address"
        placeholder="Email Address"
        value={email}
        onChangeText={setEmail}
      />
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      <PrimaryButton title="Next" onPress={handleSendCode} />
      {isLoading ? <ActivityIndicator style={styles.loading} color={Colors.cyan} /> : null}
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
    marginTop: 112,
    marginBottom: 88,
  },
  title: {
    color: Colors.text,
    fontSize: 44,
    textAlign: "center",
  },
  subtitle: {
    color: Colors.muted,
    fontSize: 23,
    textAlign: "center",
    marginTop: 24,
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
