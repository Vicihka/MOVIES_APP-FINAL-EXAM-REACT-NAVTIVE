import { createRef, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { StaticScreenProps } from "@react-navigation/native";
import { useNavigation } from "@react-navigation/native";
import { PrimaryButton } from "../../components/PrimaryButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Colors } from "../../constants/Colors";
import {
  sendRegistrationCode,
  sendResetPasswordCode,
  verifyRegistrationCode,
} from "../../network/services/AuthService";

const RESEND_TIME = 60;

type Props = StaticScreenProps<{
  email: string;
  token?: string;
  nextScreen?: "Login" | "Home";
  type?: "verify" | "reset";
}>;

export function VerificationScreen({ route }: Props) {
  const navigation = useNavigation();
  const { email, token, nextScreen, type = "verify" } = route.params;
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef(code.map(() => createRef<TextInput>()));
  const [resendTime, setResendTime] = useState(RESEND_TIME);
  const [isResending, setIsResending] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (text: string, index: number) => {
    const onlyNumber = text.replace(/\D/g, "");

    if (onlyNumber.length > 1) {
      const newCode = [...code];
      const numbers = onlyNumber.slice(0, code.length).split("");

      numbers.forEach((number, numberIndex) => {
        const targetIndex = index + numberIndex;

        if (targetIndex < code.length) {
          newCode[targetIndex] = number;
        }
      });

      setCode(newCode);
      const nextIndex = Math.min(index + numbers.length, code.length - 1);
      inputRefs.current[nextIndex].current?.focus();
      return;
    }

    const newCode = [...code];
    newCode[index] = onlyNumber.slice(-1);
    setCode(newCode);

    if (onlyNumber.length > 0 && index < code.length - 1) {
      inputRefs.current[index + 1].current?.focus();
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === "Backspace" && code[index].length === 0 && index > 0) {
      inputRefs.current[index - 1].current?.focus();
    }
  };

  const handleVerify = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      if (type === "reset") {
        navigation.navigate("CreatePassword", {
          email,
          code: code.join(""),
        });
        return;
      }

      if (!token || !nextScreen) {
        setErrorMessage("Token not found");
        return;
      }

      await verifyRegistrationCode(token, code.join(""));
      navigation.navigate(nextScreen);
    } catch (error) {
      console.log("verify error", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Verify code failed",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTime > 0 || isResending) {
      return;
    }

    try {
      setIsResending(true);
      setErrorMessage("");

      if (type === "reset") {
        await sendResetPasswordCode({ email });
        setResendTime(RESEND_TIME);
        return;
      }

      if (!token) {
        setErrorMessage("Token not found");
        return;
      }

      await sendRegistrationCode(token);
      setResendTime(RESEND_TIME);
    } catch (error) {
      console.log("resend error", error);
      setErrorMessage("Cannot resend code");
    } finally {
      setIsResending(false);
    }
  };

  const formatTime = (time: number) => {
    const minute = Math.floor(time / 60);
    const second = time % 60;
    return `${minute}:${second.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    if (resendTime === 0) {
      return;
    }

    const timer = setInterval(() => {
      setResendTime((oldTime) => oldTime - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [resendTime]);

  return (
    <View style={styles.container}>
      <ScreenHeader title="" />
      <View style={styles.content}>
        <Text style={styles.title}>Verifying Your Account</Text>
        <Text style={styles.subtitle}>
          We have just sent you 6 digit code via your{"\n"}email{" "}
          <Text style={styles.email}>{email}</Text>
        </Text>
        <View style={styles.codeRow}>
          {code.map((value, index) => (
            <TextInput
              key={index}
              ref={inputRefs.current[index]}
              style={[styles.codeBox, value && styles.activeCode]}
              value={value}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={({ nativeEvent }) =>
                handleKeyPress(nativeEvent.key, index)
              }
              keyboardType="number-pad"
              maxLength={code.length}
            />
          ))}
        </View>
        <PrimaryButton
          title="Verify"
          onPress={handleVerify}
        />
        {isLoading ? <ActivityIndicator style={styles.loading} color={Colors.cyan} /> : null}
        {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
        <Pressable
          style={styles.resend}
          disabled={resendTime > 0 || isResending}
          onPress={handleResend}
        >
          <Text style={styles.resendText}>
            Didn't receive code?{" "}
            <Text
              style={[
                styles.link,
                (resendTime > 0 || isResending) && styles.disabledLink,
              ]}
            >
              Resend
            </Text>
            {resendTime > 0 ? (
              <Text style={styles.timerText}> {formatTime(resendTime)}</Text>
            ) : null}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 24,
  },
  content: {
    marginTop: 64,
  },
  title: {
    color: Colors.text,
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 18,
  },
  subtitle: {
    color: Colors.muted,
    fontSize: 15,
    lineHeight: 24,
    textAlign: "center",
  },
  email: {
    color: Colors.text,
  },
  codeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 36,
    marginBottom: 64,
  },
  codeBox: {
    width: 48,
    height: 66,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    color: Colors.text,
    fontSize: 30,
    fontWeight: "800",
    textAlign: "center",
  },
  activeCode: {
    borderWidth: 1,
    borderColor: Colors.cyan,
  },
  resend: {
    alignItems: "center",
    marginTop: 42,
  },
  resendText: {
    color: Colors.muted,
    fontSize: 16,
  },
  link: {
    color: Colors.cyan,
  },
  disabledLink: {
    color: Colors.text,
    opacity: 0.35,
  },
  timerText: {
    color: Colors.muted,
  },
  error: {
    color: Colors.red,
    textAlign: "center",
    marginTop: 16,
  },
  loading: {
    marginTop: 16,
  },
});
