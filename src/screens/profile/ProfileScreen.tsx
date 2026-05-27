import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { BottomMenu } from "../../components/BottomMenu";
import { PrimaryButton } from "../../components/PrimaryButton";
import { Colors } from "../../constants/Colors";
import { User } from "../../network/models/User";
import { getProfile, logout } from "../../network/services/AuthService";
import { getToken, removeToken } from "../../network/services/TokenService";
import { clearWatchList } from "../../network/services/WatchListService";

const PROFILE_CACHE_KEY = "cached_profile";

export function ProfileScreen() {
  const navigation = useNavigation();
  const [isLogoutVisible, setIsLogoutVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [messageTitle, setMessageTitle] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [isAvatarError, setIsAvatarError] = useState(false);
  const [isNotificationEnabled, setIsNotificationEnabled] = useState(true);
  const [language] = useState("English");
  const [country] = useState("Cambodia");

  const loadProfile = async () => {
    try {
      const cachedProfile = await AsyncStorage.getItem(PROFILE_CACHE_KEY);

      if (cachedProfile) {
        setUser(JSON.parse(cachedProfile));
      } else {
        setIsProfileLoading(true);
      }

      const token = await getToken();

      if (token) {
        const data = await getProfile(token);
        setUser(data);
        setIsAvatarError(false);
        await AsyncStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(data));
      }
    } catch (error) {
      console.log("profile error", error);
    } finally {
      setIsProfileLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const token = await getToken();

      if (token) {
        await logout(token);
      }

      await removeToken();
      await AsyncStorage.removeItem(PROFILE_CACHE_KEY);
      setIsLogoutVisible(false);
      navigation.navigate("Login");
    } catch (error) {
      console.log("logout error", error);
      await removeToken();
      await AsyncStorage.removeItem(PROFILE_CACHE_KEY);
      setIsLogoutVisible(false);
      navigation.navigate("Login");
    }
  };

  const showMessage = (title: string, text: string) => {
    setMessageTitle(title);
    setMessage(text);
  };

  const handleProfileAction = async (title: string) => {
    if (title === "Member") {
      showMessage("Member", "You are a Premium Member.");
      return;
    }

    if (title === "Change Password") {
      navigation.navigate("ChangePassword");
      return;
    }

    if (title === "Notification") {
      setIsNotificationEnabled(!isNotificationEnabled);
      return;
    }

    if (title === "Clear Cache") {
      await clearWatchList();
      showMessage("Clear Cache", "Watch list cache cleared.");
      return;
    }

    if (title === "Legal and Policies") {
      showMessage(
        title,
        "This app uses TMDB movie data and the teacher authentication API for learning purposes.",
      );
      return;
    }

    if (title === "Help & Feedback") {
      showMessage(
        title,
        "For help, check login/register flow, internet connection, and TMDB token before asking the teacher.",
      );
      return;
    }

    if (title === "About Us") {
      showMessage(
        title,
        "CINEMAX is a final project movie app built with React Native, teacher auth API, and TMDB.",
      );
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.headerTitle}>Profile</Text>

        <View style={styles.userCard}>
          {user?.profile_photo_url && !isAvatarError ? (
            <Image
              source={{ uri: user.profile_photo_url }}
              style={styles.avatar}
              onError={() => setIsAvatarError(true)}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={30} color={Colors.cyan} />
            </View>
          )}
          <View style={styles.userInfo}>
            <Text style={styles.name}>
              {user?.name ?? (isProfileLoading ? "Loading profile..." : "Guest User")}
            </Text>
            <Text style={styles.email}>
              {user?.email ?? (isProfileLoading ? "Please wait" : "No email")}
            </Text>
          </View>
          {isProfileLoading ? <ActivityIndicator color={Colors.cyan} /> : null}
          <Pressable onPress={() => navigation.navigate("EditProfile")}>
            <Ionicons name="create-outline" size={32} color={Colors.cyan} />
          </Pressable>
        </View>

        <View style={styles.premiumCard}>
          <View style={styles.premiumIcon}>
            <Ionicons name="ribbon" size={26} color={Colors.text} />
          </View>
          <View>
            <Text style={styles.premiumTitle}>Premium Member</Text>
            <Text style={styles.premiumText}>
              New movies are coming for you,{"\n"}Download Now!
            </Text>
          </View>
        </View>

        <ProfileSection
          title="Account"
          onItemPress={handleProfileAction}
          items={[
            { icon: "person", title: "Member", value: "Premium", action: "info" },
            { icon: "lock-closed", title: "Change Password", action: "navigate" },
          ]}
        />
        <ProfileSection
          title="General"
          onItemPress={handleProfileAction}
          items={[
            {
              icon: "notifications",
              title: "Notification",
              value: isNotificationEnabled ? "On" : "Off",
              action: "toggle",
            },
            { icon: "globe", title: "Language", value: language, action: "info" },
            { icon: "flag", title: "Country", value: country, action: "info" },
            { icon: "trash", title: "Clear Cache", action: "button" },
          ]}
        />
        <ProfileSection
          title="More"
          onItemPress={handleProfileAction}
          items={[
            { icon: "shield", title: "Legal and Policies", action: "info" },
            { icon: "help-circle", title: "Help & Feedback", action: "info" },
            { icon: "information-circle", title: "About Us", action: "info" },
          ]}
        />

        <PrimaryButton title="Log Out" outline onPress={() => setIsLogoutVisible(true)} />
        <View style={styles.bottomSpace} />
      </ScrollView>
      <BottomMenu active="Profile" />
      <Modal transparent visible={message.length > 0} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.messageCard}>
            <Ionicons name="information-circle" size={58} color={Colors.cyan} />
            <Text style={styles.messageTitle}>{messageTitle}</Text>
            <Text style={styles.messageText}>{message}</Text>
            <Pressable
              style={styles.messageButton}
              onPress={() => {
                setMessage("");
                setMessageTitle("");
              }}
            >
              <Text style={styles.messageButtonText}>OK</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      <Modal transparent visible={isLogoutVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.questionIcon}>
              <Text style={styles.questionMark}>?</Text>
            </View>
            <Text style={styles.modalTitle}>Are you sure ?</Text>
            <Text style={styles.modalText}>
              Ullamcorper imperdiet urna id non sed est sem. Rhoncus amet, enim
              purus gravida donec aliquet.
            </Text>
            <View style={styles.modalButtons}>
              <Pressable
                style={styles.modalOutline}
                onPress={handleLogout}
              >
                <Text style={styles.modalOutlineText}>Log Out</Text>
              </Pressable>
              <Pressable
                style={styles.modalFilled}
                onPress={() => setIsLogoutVisible(false)}
              >
                <Text style={styles.modalFilledText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

type Item = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  value?: string;
  action?: "navigate" | "select" | "toggle" | "button" | "info";
};

function ProfileSection({
  title,
  items,
  onItemPress,
}: {
  title: string;
  items: Item[];
  onItemPress: (title: string) => void | Promise<void>;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {items.map((item, index) => (
        <View key={item.title}>
          <Pressable style={styles.row} onPress={() => onItemPress(item.title)}>
            <View style={styles.rowIcon}>
              <Ionicons name={item.icon} size={24} color={Colors.cyan} />
            </View>
            <Text style={styles.rowText}>{item.title}</Text>
            {item.title === "Member" ? (
              <View style={styles.premiumBadge}>
                <Ionicons name="ribbon" size={18} color={Colors.orange} />
                <Text style={styles.premiumValue}>{item.value}</Text>
              </View>
            ) : item.value && item.action !== "toggle" ? (
              <Text style={styles.valueText}>{item.value}</Text>
            ) : null}
            {item.action === "toggle" ? (
              <View style={[
                styles.switchTrack,
                item.value === "On" && styles.switchTrackActive,
              ]}>
                <View style={[
                  styles.switchThumb,
                  item.value === "On" && styles.switchThumbActive,
                ]} />
              </View>
            ) : item.action !== "info" ? (
              <Ionicons name="chevron-forward" size={26} color={Colors.cyan} />
            ) : null}
          </Pressable>
          {index !== items.length - 1 ? <View style={styles.divider} /> : null}
        </View>
      ))}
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
    paddingHorizontal: 26,
    paddingTop: 48,
  },
  headerTitle: {
    color: Colors.text,
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 34,
  },
  userCard: {
    height: 104,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 36,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.surface,
  },
  avatarPlaceholder: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  userInfo: {
    flex: 1,
    marginLeft: 16,
  },
  name: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 8,
  },
  email: {
    color: Colors.muted,
    fontSize: 15,
  },
  premiumCard: {
    minHeight: 132,
    borderRadius: 18,
    backgroundColor: Colors.orange,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 28,
    marginBottom: 36,
  },
  premiumIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  premiumTitle: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 8,
  },
  premiumText: {
    color: Colors.text,
    fontSize: 17,
    lineHeight: 26,
  },
  section: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 22,
    marginBottom: 30,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 18,
  },
  row: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
  },
  rowIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 18,
  },
  rowText: {
    flex: 1,
    color: Colors.text,
    fontSize: 18,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 62,
  },
  bottomSpace: {
    height: 36,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(31, 29, 43, 0.85)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 26,
  },
  modalCard: {
    width: "100%",
    borderRadius: 30,
    backgroundColor: Colors.surface,
    alignItems: "center",
    paddingHorizontal: 28,
    paddingVertical: 46,
  },
  questionIcon: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: Colors.orange,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 46,
  },
  questionMark: {
    color: Colors.surface,
    fontSize: 56,
    fontWeight: "900",
  },
  modalTitle: {
    color: Colors.text,
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 28,
  },
  modalText: {
    color: Colors.muted,
    fontSize: 17,
    lineHeight: 27,
    textAlign: "center",
    marginBottom: 42,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 16,
    width: "100%",
  },
  modalOutline: {
    flex: 1,
    minWidth: 130,
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    borderColor: Colors.cyan,
    alignItems: "center",
    justifyContent: "center",
  },
  modalFilled: {
    flex: 1,
    minWidth: 130,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.cyan,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOutlineText: {
    color: Colors.cyan,
    fontSize: 20,
    textAlign: "center",
  },
  modalFilledText: {
    color: Colors.text,
    fontSize: 20,
    textAlign: "center",
  },
  messageCard: {
    width: "100%",
    borderRadius: 24,
    backgroundColor: Colors.surface,
    alignItems: "center",
    padding: 28,
  },
  messageText: {
    color: Colors.text,
    fontSize: 20,
    textAlign: "center",
    marginTop: 16,
    marginBottom: 24,
  },
  messageTitle: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: "800",
    marginTop: 16,
  },
  valueText: {
    color: Colors.muted,
    fontSize: 14,
    marginRight: 12,
  },
  premiumBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginRight: 12,
  },
  premiumValue: {
    color: Colors.orange,
    fontSize: 17,
    fontWeight: "800",
  },
  switchTrack: {
    width: 52,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.surfaceLight,
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  switchTrackActive: {
    backgroundColor: "rgba(18, 205, 217, 0.35)",
  },
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.muted,
  },
  switchThumbActive: {
    backgroundColor: Colors.cyan,
    alignSelf: "flex-end",
  },
  messageButton: {
    width: 180,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.cyan,
    alignItems: "center",
    justifyContent: "center",
  },
  messageButtonText: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: "600",
  },
});
