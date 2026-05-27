import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { AppInput } from "../../components/AppInput";
import { PrimaryButton } from "../../components/PrimaryButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Colors } from "../../constants/Colors";
import { register } from "../../network/services/AuthService";
import { saveToken } from "../../network/services/TokenService";

export function RegisterScreen() {
  const navigation = useNavigation();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [isAgree, setIsAgree] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleRegister = async () => {
    if (!isAgree) {
      setErrorMessage("Please agree to Terms and Privacy Policy");
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");

      console.log("register", fullName, email, password);
      const names = fullName.trim().split(" ");
      const data = await register({
        first_name: names[0] ?? fullName,
        last_name: names.slice(1).join(" ") || "User",
        email,
        password,
        password_confirmation: password,
        remember: false,
      });
      const token = data.token ?? data.Token ?? data.access_token;

      if (token) {
        await saveToken(token);
        navigation.navigate("Verification", {
          email,
          token,
          nextScreen: "Login",
        });
      } else {
        setErrorMessage(data.message ?? "Register failed");
      }
    } catch (error) {
      console.log("register error", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Register failed",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Sign Up" />
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Let's get started</Text>
        <Text style={styles.heroText}>The latest movies and series{"\n"}are here</Text>
      </View>
      <AppInput
        label="Full Name"
        placeholder="Full Name"
        value={fullName}
        onChangeText={setFullName}
      />
      <AppInput
        label="Email Address"
        placeholder="Email Address"
        value={email}
        onChangeText={setEmail}
      />
      <AppInput
        label="Password"
        placeholder="Password"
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
      <Pressable style={styles.termsRow} onPress={() => setIsAgree(!isAgree)}>
        <View style={[styles.checkbox, isAgree && styles.checked]}>
          {isAgree ? <Ionicons name="checkmark" size={22} color={Colors.text} /> : null}
        </View>
        <Text style={styles.terms}>
          I agree to the <Text style={styles.link}>Terms and Services</Text>
          {"\n"}and <Text style={styles.link}>Privacy Policy</Text>
        </Text>
      </Pressable>
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      <PrimaryButton title="Sign Up" onPress={handleRegister} />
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
    alignItems: "center",
    marginTop: 42,
    marginBottom: 82,
  },
  heroTitle: {
    color: Colors.text,
    fontSize: 36,
    fontWeight: "800",
    marginBottom: 14,
  },
  heroText: {
    color: Colors.text,
    fontSize: 20,
    lineHeight: 30,
    textAlign: "center",
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 46,
  },
  checkbox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.muted,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  checked: {
    backgroundColor: Colors.cyan,
    borderColor: Colors.cyan,
  },
  terms: {
    color: Colors.muted,
    fontSize: 17,
    lineHeight: 28,
  },
  link: {
    color: Colors.cyan,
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
