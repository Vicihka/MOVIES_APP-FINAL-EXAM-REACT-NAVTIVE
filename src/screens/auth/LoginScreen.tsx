import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { AppInput } from "../../components/AppInput";
import { PrimaryButton } from "../../components/PrimaryButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Colors } from "../../constants/Colors";
import { login, sendRegistrationCode } from "../../network/services/AuthService";
import { saveToken } from "../../network/services/TokenService";

export function LoginScreen() {
  const navigation = useNavigation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const data = await login({ email, password });
      const token = data.token ?? data.Token ?? data.access_token;

      if (token) {
        await saveToken(token);

        if (data.is_verify === false) {
          await sendRegistrationCode(token);
          navigation.navigate("Verification", {
            email,
            token,
            nextScreen: "Home",
          });
        } else {
          navigation.navigate("Home");
        }
      } else {
        setErrorMessage(data.message ?? "Login failed");
      }
    } catch (error) {
      console.log("login error", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Login" />
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Hi, Welcome</Text>
        <Text style={styles.heroText}>Welcome back! Please enter{"\n"}your details.</Text>
      </View>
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
      <Pressable
        style={styles.forgot}
        onPress={() => navigation.navigate("ResetPassword")}
      >
        <Text style={styles.forgotText}>Forgot Password?</Text>
      </Pressable>
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      <PrimaryButton title="Login" onPress={handleLogin} />
      {isLoading ? <ActivityIndicator style={styles.loading} color={Colors.cyan} /> : null}
      <Pressable
        style={styles.register}
        onPress={() => navigation.navigate("Register")}
      >
        <Text style={styles.registerText}>Create new account</Text>
      </Pressable>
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
    marginBottom: 96,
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
    textAlign: "center",
    lineHeight: 30,
  },
  forgot: {
    alignSelf: "flex-end",
    marginTop: -12,
    marginBottom: 54,
  },
  forgotText: {
    color: Colors.cyan,
    fontSize: 18,
  },
  register: {
    marginTop: 22,
    alignItems: "center",
  },
  registerText: {
    color: Colors.muted,
    fontSize: 16,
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
