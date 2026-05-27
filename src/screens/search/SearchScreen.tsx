import { ActivityIndicator, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { BottomMenu } from "../../components/BottomMenu";
import { MovieItem } from "../../components/MovieItem";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Colors } from "../../constants/Colors";
import { Movie } from "../../network/models/Movie";
import { searchMovies } from "../../network/services/MovieService";

export function SearchScreen() {
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState("");
  const [result, setResult] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isInfoVisible, setIsInfoVisible] = useState(false);

  const loadSearchResult = async (text: string) => {
    if (text.trim().length < 2) {
      setResult([]);
      setErrorMessage("");
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");
      const data = await searchMovies(text);
      setResult(data);
    } catch (error) {
      console.log("search error", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Cannot search movie",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadSearchResult(searchText);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchText]);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <ScreenHeader
          title="Search"
          rightIcon="information-circle-outline"
          onRightPress={() => setIsInfoVisible(true)}
        />
        <View style={styles.searchBox}>
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search movie"
            style={styles.input}
            placeholderTextColor={Colors.muted}
          />
          <Ionicons name="search" size={24} color={Colors.muted} />
        </View>
        {isLoading ? <ActivityIndicator color={Colors.cyan} /> : null}
        {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
        {!isLoading && result.length > 0 ? (
          <FlatList
            data={result}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <MovieItem
                movie={item}
                horizontal
                onPress={() => navigation.navigate("MovieDetail", { movieId: item.id })}
              />
            )}
          />
        ) : !isLoading && searchText.length > 0 ? (
          <View style={styles.empty}>
            <Ionicons name="search-circle-outline" size={92} color={Colors.orange} />
            <Text style={styles.emptyTitle}>We Are Sorry, We Can{"\n"}Not Find The Movie :(</Text>
            <Text style={styles.emptyText}>
              Find your movie by Type title,{"\n"}categories, years, etc
            </Text>
          </View>
        ) : null}
      </View>
      <Modal transparent visible={isInfoVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Ionicons name="search-circle-outline" size={64} color={Colors.cyan} />
            <Text style={styles.modalTitle}>Search Movies</Text>
            <Text style={styles.modalText}>
              Type at least 2 letters. You can search by movie title and open any result to view details.
            </Text>
            <Pressable style={styles.modalButton} onPress={() => setIsInfoVisible(false)}>
              <Text style={styles.modalButtonText}>OK</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      <BottomMenu active="Search" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
  },
  searchBox: {
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.surfaceLight,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  input: {
    flex: 1,
    color: Colors.text,
    fontSize: 16,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 120,
  },
  emptyTitle: {
    color: Colors.text,
    fontSize: 18,
    lineHeight: 28,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 14,
  },
  emptyText: {
    color: Colors.muted,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginTop: 10,
  },
  error: {
    color: Colors.red,
    textAlign: "center",
    marginBottom: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(31, 29, 43, 0.86)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 26,
  },
  modalCard: {
    width: "100%",
    borderRadius: 24,
    backgroundColor: Colors.surface,
    alignItems: "center",
    padding: 28,
  },
  modalTitle: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: "800",
    marginTop: 16,
  },
  modalText: {
    color: Colors.muted,
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    marginTop: 14,
    marginBottom: 24,
  },
  modalButton: {
    width: 180,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.cyan,
    alignItems: "center",
    justifyContent: "center",
  },
  modalButtonText: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
});
