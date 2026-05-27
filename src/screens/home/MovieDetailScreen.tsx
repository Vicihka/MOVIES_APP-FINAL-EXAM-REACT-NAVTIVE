import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { StaticScreenProps } from "@react-navigation/native";
import { Colors } from "../../constants/Colors";
import { ScreenHeader } from "../../components/ScreenHeader";
import { Movie } from "../../network/models/Movie";
import { fetchMovieCast, fetchMovieDetail } from "../../network/services/MovieService";
import { isMovieInWatchList, toggleWatchListMovie } from "../../network/services/WatchListService";

type Props = StaticScreenProps<{
  movieId: number;
}>;

export function MovieDetailScreen({ route }: Props) {
  const { movieId } = route.params;
  const [movie, setMovie] = useState<Movie | null>(null);
  const [casts, setCasts] = useState<{ id: number; name: string; image: string }[]>([]);
  const [tab, setTab] = useState<"about" | "reviews" | "cast">("about");
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const loadMovie = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");
      const [detail, castData] = await Promise.all([
        fetchMovieDetail(movieId),
        fetchMovieCast(movieId),
      ]);
      setMovie(detail);
      setCasts(castData);
      setIsSaved(await isMovieInWatchList(detail.id));
    } catch (error) {
      console.log("movie detail error", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Cannot load movie detail",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMovie();
  }, [movieId]);

  const handleToggleWatchList = async () => {
    if (!movie) {
      return;
    }

    const nextSaved = await toggleWatchListMovie(movie);
    setIsSaved(nextSaved);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Detail"
        rightIcon={isSaved ? "bookmark" : "bookmark-outline"}
        onRightPress={handleToggleWatchList}
      />
      {isLoading ? <ActivityIndicator color={Colors.cyan} /> : null}
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      {movie ? (
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Image source={{ uri: movie.backdrop }} style={styles.backdrop} />
          <Image source={{ uri: movie.poster }} style={styles.poster} />
          <View style={styles.ratingBox}>
            <Text style={styles.rating}>★ {movie.rating}</Text>
          </View>
        </View>
        <View style={styles.content}>
          <Text style={styles.title}>{movie.title}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.meta}>
              <Ionicons name="calendar-outline" size={14} /> {movie.year}
            </Text>
            <Text style={styles.separator}>|</Text>
            <Text style={styles.meta}>
              <Ionicons name="time-outline" size={14} /> {movie.duration}
            </Text>
            <Text style={styles.separator}>|</Text>
            <Text style={styles.meta}>
              <Ionicons name="ticket-outline" size={14} /> {movie.genre}
            </Text>
          </View>
          <View style={styles.tabs}>
            <Pressable onPress={() => setTab("about")}>
              <Text style={[styles.tab, tab === "about" && styles.activeTab]}>
                About Movie
              </Text>
            </Pressable>
            <Pressable onPress={() => setTab("reviews")}>
              <Text style={[styles.tab, tab === "reviews" && styles.activeTab]}>
                Reviews
              </Text>
            </Pressable>
            <Pressable onPress={() => setTab("cast")}>
              <Text style={[styles.tab, tab === "cast" && styles.activeTab]}>
                Cast
              </Text>
            </Pressable>
          </View>
          {tab === "about" ? <Text style={styles.description}>{movie.description}</Text> : null}
          {tab === "reviews" ? <ReviewList /> : null}
          {tab === "cast" ? <CastList casts={casts} /> : null}
        </View>
      </ScrollView>
      ) : null}
    </View>
  );
}

function ReviewList() {
  return (
    <View>
      {[1, 2].map((item) => (
        <View key={item} style={styles.reviewRow}>
          <View style={styles.reviewAvatar}>
            <Ionicons name="person" size={28} color={Colors.text} />
          </View>
          <Text style={styles.reviewRate}>6.3</Text>
          <View style={styles.reviewContent}>
            <Text style={styles.reviewName}>Iqbal Shafiq Rozaan</Text>
            <Text style={styles.reviewText}>
              From DC Comics comes the Suicide Squad, an antihero team of
              incarcerated supervillains who act as deniable assets for the
              United States government.
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function CastList({ casts }: { casts: { id: number; name: string; image: string }[] }) {
  return (
    <View style={styles.castGrid}>
      {casts.map((item) => (
        <View key={item.id} style={styles.castItem}>
          {item.image ? (
            <Image source={{ uri: item.image }} style={styles.castImage} />
          ) : (
            <View style={styles.castImage} />
          )}
          <Text style={styles.castName}>{item.name}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 24,
  },
  hero: {
    height: 290,
    marginHorizontal: -24,
  },
  backdrop: {
    width: "100%",
    height: 210,
    backgroundColor: Colors.surface,
  },
  poster: {
    width: 110,
    height: 150,
    borderRadius: 12,
    position: "absolute",
    left: 64,
    bottom: 0,
    backgroundColor: Colors.surface,
  },
  ratingBox: {
    position: "absolute",
    right: 22,
    bottom: 38,
    backgroundColor: "rgba(37, 40, 54, 0.9)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  rating: {
    color: Colors.orange,
    fontWeight: "700",
  },
  content: {
    paddingTop: 8,
  },
  title: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: "800",
    marginLeft: 132,
    marginBottom: 22,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    marginBottom: 34,
  },
  meta: {
    color: Colors.muted,
    fontSize: 13,
  },
  separator: {
    color: Colors.muted,
  },
  tabs: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  activeTab: {
    color: Colors.text,
    borderBottomWidth: 4,
    borderBottomColor: Colors.surfaceLight,
    paddingBottom: 12,
  },
  tab: {
    color: Colors.text,
    fontSize: 16,
    paddingBottom: 12,
  },
  description: {
    color: Colors.text,
    fontSize: 15,
    lineHeight: 23,
  },
  reviewRow: {
    flexDirection: "row",
    marginBottom: 26,
  },
  reviewAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#684b72",
    alignItems: "center",
    justifyContent: "center",
  },
  reviewRate: {
    position: "absolute",
    left: 20,
    top: 60,
    color: Colors.cyan,
    fontSize: 12,
  },
  reviewContent: {
    flex: 1,
    marginLeft: 16,
  },
  reviewName: {
    color: Colors.text,
    fontWeight: "700",
    marginBottom: 8,
  },
  reviewText: {
    color: Colors.text,
    fontSize: 13,
    lineHeight: 19,
  },
  castGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  castItem: {
    width: "45%",
    alignItems: "center",
    marginBottom: 28,
  },
  castImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.surface,
    marginBottom: 12,
  },
  castName: {
    color: Colors.text,
    fontSize: 14,
    textAlign: "center",
  },
  error: {
    color: Colors.red,
    textAlign: "center",
    marginBottom: 20,
  },
});
