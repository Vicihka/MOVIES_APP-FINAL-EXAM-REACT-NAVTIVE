import { ActivityIndicator, FlatList, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View, TextStyle } from "react-native";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { BottomMenu } from "../../components/BottomMenu";
import { MovieItem } from "../../components/MovieItem";
import { Colors } from "../../constants/Colors";
import { Movie } from "../../network/models/Movie";
import { fetchNowPlayingMovies, fetchPopularMovies, fetchTopRatedMovies, fetchUpcomingMovies } from "../../network/services/MovieService";

export function HomeScreen() {
  const navigation = useNavigation();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [featuredMovies, setFeaturedMovies] = useState<Movie[]>([]);
  const [activeTab, setActiveTab] = useState("Now playing");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const loadMovies = async (tabName: string) => {
    if (tabName === activeTab && movies.length > 0) {
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");
      setActiveTab(tabName);

      const data =
        tabName === "Top rated"
          ? await fetchTopRatedMovies()
          : tabName === "Popular"
            ? await fetchPopularMovies()
            : tabName === "Upcoming"
              ? await fetchUpcomingMovies()
            : await fetchNowPlayingMovies();

      setMovies(data);
      setFeaturedMovies(data.slice(0, 3));
    } catch (error) {
      console.log("movie error", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Cannot load movies",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMovies("Now playing");
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>What do you want to watch?</Text>
        <Pressable style={styles.searchBox} onPress={() => navigation.navigate("Search")}>
          <TextInput
            editable={false}
            placeholder="Search"
            placeholderTextColor={Colors.muted}
            style={styles.searchInput}
          />
          <Ionicons name="search" size={24} color={Colors.muted} />
        </Pressable>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.featuredList}
        >
          {featuredMovies.map((item, index) => (
            <Pressable
              key={item.id}
              style={styles.featuredItem}
              onPress={() => navigation.navigate("MovieDetail", { movieId: item.id })}
            >
              <Image source={{ uri: item.poster }} style={styles.featuredPoster} />
              <Text
                style={[
                  styles.featuredNumber,
                  index === 0 && styles.firstFeaturedNumber,
                ]}
              >
                {index + 1}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.tabs}>
          {["Now playing", "Upcoming", "Top rated", "Popular"].map((item) => (
            <Pressable key={item} onPress={() => loadMovies(item)}>
              <Text style={[styles.tab, activeTab === item && styles.activeTab]}>
                {item}
              </Text>
            </Pressable>
          ))}
        </View>

        {isLoading ? <ActivityIndicator color={Colors.cyan} /> : null}
        {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
        {!isLoading ? (
          <FlatList
            data={movies}
            scrollEnabled={false}
            numColumns={3}
            columnWrapperStyle={styles.gridRow}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <MovieItem
                movie={item}
                onPress={() => navigation.navigate("MovieDetail", { movieId: item.id })}
              />
            )}
          />
        ) : null}
      </ScrollView>
      <BottomMenu active="Home" />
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
    paddingHorizontal: 24,
    paddingTop: 48,
  },
  title: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 26,
  },
  searchBox: {
    height: 44,
    borderRadius: 16,
    backgroundColor: Colors.surfaceLight,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 15,
  },
  featuredList: {
    marginBottom: 26,
  },
  featuredItem: {
    width: 154,
    height: 250,
    marginRight: 18,
  },
  featuredPoster: {
    width: 144,
    height: 210,
    borderRadius: 14,
    backgroundColor: Colors.surface,
  },
  featuredNumber: {
    position: "absolute",
    left: 0,
    bottom: 0,
    color: Colors.background,
    fontSize: 86,
    fontWeight: "900",
    textShadow: `1px 1px 0 ${Colors.cyan}, -1px -1px 0 ${Colors.cyan}, 1px -1px 0 ${Colors.cyan}, -1px 1px 0 ${Colors.cyan}`,
  } as TextStyle,
  firstFeaturedNumber: {
    left: 2,
  },
  tabs: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },
  activeTab: {
    color: Colors.text,
    fontSize: 16,
    borderBottomWidth: 4,
    borderBottomColor: Colors.surfaceLight,
    paddingBottom: 12,
  },
  tab: {
    color: Colors.text,
    fontSize: 16,
    paddingBottom: 12,
  },
  gridRow: {
    justifyContent: "space-between",
  },
  error: {
    color: Colors.red,
    textAlign: "center",
    marginBottom: 20,
  },
});
