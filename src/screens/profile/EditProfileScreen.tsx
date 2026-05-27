import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { BottomMenu } from "../../components/BottomMenu";
import { AppInput } from "../../components/AppInput";
import { PrimaryButton } from "../../components/PrimaryButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Colors } from "../../constants/Colors";
import { getProfile, updateProfile, uploadProfilePhoto } from "../../network/services/AuthService";
import { getToken } from "../../network/services/TokenService";

const PROFILE_CACHE_KEY = "cached_profile";

export function EditProfileScreen() {
  const navigation = useNavigation();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [isAvatarError, setIsAvatarError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const loadProfile = async () => {
    try {
      const token = await getToken();

      if (!token) {
        return;
      }

      const user = await getProfile(token);
      const name =
        user.name && user.name !== user.email
          ? user.name
          : `${user.first_name} ${user.last_name}`.trim();

      setFullName(name);
      setEmail(user.email);
      setProfilePhoto(user.profile_photo_url ?? "");
      setIsAvatarError(false);
    } catch (error) {
      console.log("edit profile load error", error);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const token = await getToken();
      const names = fullName.split(" ");

      if (!token) {
        setErrorMessage("Please login first");
        return;
      }

      const data = await updateProfile(token, {
        first_name: names[0] ?? fullName,
        last_name: names[1] ?? "",
        email,
      });
      await AsyncStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(data.user));
      navigation.navigate("Profile");
    } catch (error) {
      console.log("update profile error", error);
      setErrorMessage("Update profile failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePickPhoto = async () => {
    try {
      setErrorMessage("");

      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setErrorMessage("Please allow photo permission");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) {
        return;
      }

      const token = await getToken();

      if (!token) {
        setErrorMessage("Please login first");
        return;
      }

      const uri = result.assets[0].uri;
      setProfilePhoto(uri);
      setIsAvatarError(false);
      const data = await uploadProfilePhoto(token, uri);
      const cachedProfile = await AsyncStorage.getItem(PROFILE_CACHE_KEY);

      if (cachedProfile) {
        await AsyncStorage.setItem(
          PROFILE_CACHE_KEY,
          JSON.stringify({
            ...JSON.parse(cachedProfile),
            profile_photo_url: data.url,
          }),
        );
      }
    } catch (error) {
      console.log("pick photo error", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Upload photo failed",
      );
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Edit Profile" />
        <View style={styles.profileHead}>
          <View>
            {profilePhoto && !isAvatarError ? (
              <Image
                source={{ uri: profilePhoto }}
                style={styles.avatar}
                onError={() => setIsAvatarError(true)}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={62} color={Colors.cyan} />
              </View>
            )}
            <Pressable style={styles.editIcon} onPress={handlePickPhoto}>
              <Ionicons name="pencil" size={28} color={Colors.cyan} />
            </Pressable>
          </View>
          <Text style={styles.name}>{fullName || "Your Name"}</Text>
          <Text style={styles.email}>{email || "Email"}</Text>
        </View>

        <AppInput
          label="Full Name"
          placeholder="Full Name"
          value={fullName}
          onChangeText={setFullName}
        />
        <AppInput
          label="Email"
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
        />
        <AppInput
          label="Password"
          placeholder="Password"
          value={password}
          secureTextEntry
          onChangeText={setPassword}
        />
        <AppInput
          label="Phone Number"
          placeholder="Phone Number"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
        />

        {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
        <PrimaryButton title="Save Changes" onPress={handleUpdateProfile} />
        {isLoading ? <ActivityIndicator style={styles.loading} color={Colors.cyan} /> : null}
        <View style={styles.bottomSpace} />
      </ScrollView>
      <BottomMenu active="Profile" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
    paddingHorizontal: 28,
  },
  profileHead: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 86,
  },
  avatar: {
    width: 124,
    height: 124,
    borderRadius: 62,
  },
  avatarPlaceholder: {
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  editIcon: {
    position: "absolute",
    right: -8,
    bottom: -8,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    color: Colors.text,
    fontSize: 30,
    fontWeight: "800",
    marginTop: 38,
    marginBottom: 14,
  },
  email: {
    color: Colors.muted,
    fontSize: 22,
  },
  bottomSpace: {
    height: 40,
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
