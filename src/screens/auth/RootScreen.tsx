import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { PrimaryButton } from "../../components/PrimaryButton";
import { Colors } from "../../constants/Colors";

export function RootScreen() {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.logoBox}>
        <View style={styles.tv}>
          <View style={styles.antennaLeft} />
          <View style={styles.antennaRight} />
          <Text style={styles.cn}>CN</Text>
        </View>
        <Text style={styles.logo}>CINEMAX</Text>
        <Text style={styles.subtitle}>
          Enter your registered{"\n"}Phone Number to Sign Up
        </Text>
      </View>

      <PrimaryButton title="Sign Up" onPress={() => navigation.navigate("Register")} />
      <Pressable style={styles.loginRow} onPress={() => navigation.navigate("Login")}>
        <Text style={styles.loginText}>
          I already have an account? <Text style={styles.link}>Login</Text>
        </Text>
      </Pressable>

      <View style={styles.dividerRow}>
        <View style={styles.line} />
        <Text style={styles.dividerText}>Or Sign up with</Text>
        <View style={styles.line} />
      </View>

      <View style={styles.socialRow}>
        <Pressable style={[styles.social, styles.google]}>
          <Ionicons name="logo-google" size={42} color="#4285f4" />
        </Pressable>
        <Pressable style={styles.social}>
          <Ionicons name="logo-apple" size={42} color={Colors.text} />
        </Pressable>
        <Pressable style={[styles.social, styles.facebook]}>
          <Ionicons name="logo-facebook" size={48} color={Colors.text} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 28,
    justifyContent: "center",
  },
  logoBox: {
    alignItems: "center",
    marginBottom: 92,
  },
  tv: {
    width: 132,
    height: 92,
    borderWidth: 12,
    borderColor: Colors.cyan,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 72,
  },
  antennaLeft: {
    position: "absolute",
    top: -44,
    left: 42,
    width: 8,
    height: 54,
    backgroundColor: Colors.cyan,
    transform: [{ rotate: "-42deg" }],
  },
  antennaRight: {
    position: "absolute",
    top: -44,
    right: 42,
    width: 8,
    height: 54,
    backgroundColor: Colors.cyan,
    transform: [{ rotate: "42deg" }],
  },
  cn: {
    color: Colors.background,
    backgroundColor: Colors.cyan,
    padding: 12,
    borderRadius: 8,
    fontSize: 24,
    fontWeight: "800",
  },
  logo: {
    color: Colors.text,
    fontSize: 42,
    letterSpacing: 3,
    fontWeight: "800",
    marginBottom: 22,
  },
  subtitle: {
    color: Colors.muted,
    fontSize: 22,
    lineHeight: 32,
    textAlign: "center",
    fontWeight: "700",
  },
  loginRow: {
    alignItems: "center",
    marginTop: 48,
    marginBottom: 86,
  },
  loginText: {
    color: Colors.muted,
    fontSize: 22,
  },
  link: {
    color: Colors.cyan,
    fontWeight: "700",
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 54,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    color: Colors.muted,
    fontSize: 20,
    marginHorizontal: 18,
  },
  socialRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  social: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  google: {
    backgroundColor: "#f1f5f8",
  },
  facebook: {
    backgroundColor: "#4267b2",
  },
});
