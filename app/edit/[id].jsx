import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import ImagePickerButton from "../../components/ImagePickerButton";
import { getPost, updatePost } from "../../services/firebase";
import { Colors, Categories } from "../../constants/theme";

export default function EditPostScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("General");
  const [imageUri, setImageUri] = useState(null);
  const [originalImageUrl, setOriginalImageUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    async function fetchPost() {
      try {
        const post = await getPost(id);
        setTitle(post.title);
        setBody(post.body);
        setCategory(post.category);
        setImageUri(post.imageUrl);
        setOriginalImageUrl(post.imageUrl);
      } catch (error) {
        Alert.alert("Error", error.message);
        router.back();
      } finally {
        setLoading(false);
      }
    }
    fetchPost();
  }, [id]);

  function validate() {
    const newErrors = {};
    if (!title.trim()) newErrors.title = "Title is required";
    else if (title.trim().length > 100)
      newErrors.title = "Title must be under 100 characters";
    if (!body.trim()) newErrors.body = "Content is required";
    else if (body.trim().length > 500)
      newErrors.body = "Content must be under 500 characters";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      // Determine if a new local image was picked (not a Firebase URL)
      const isNewImage = imageUri && imageUri !== originalImageUrl;

      await updatePost(
        id,
        {
          title: title.trim(),
          body: body.trim(),
          category,
          imageUrl: imageUri, // null if removed, original URL if unchanged
        },
        isNewImage ? imageUri : null
      );
      Alert.alert("Success", "Post updated!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={[styles.input, errors.title && styles.inputError]}
          value={title}
          onChangeText={setTitle}
          maxLength={100}
          editable={!saving}
        />
        {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
        <Text style={styles.charCount}>{title.length}/100</Text>

        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryRow}>
          {Categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryChip,
                category === cat && styles.categoryChipActive,
              ]}
              onPress={() => setCategory(cat)}
              disabled={saving}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  category === cat && styles.categoryChipTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Content</Text>
        <TextInput
          style={[styles.input, styles.textArea, errors.body && styles.inputError]}
          value={body}
          onChangeText={setBody}
          multiline
          numberOfLines={5}
          maxLength={500}
          textAlignVertical="top"
          editable={!saving}
        />
        {errors.body && <Text style={styles.errorText}>{errors.body}</Text>}
        <Text style={styles.charCount}>{body.length}/500</Text>

        <Text style={styles.label}>Image</Text>
        <ImagePickerButton
          imageUri={imageUri}
          onImageSelected={setImageUri}
          onImageRemoved={() => setImageUri(null)}
        />

        <TouchableOpacity
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color={Colors.primary} />
          ) : (
            <Text style={styles.buttonText}>Save Changes</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 6,
    marginTop: 16,
  },
  input: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
  },
  textArea: {
    minHeight: 120,
  },
  inputError: {
    borderColor: Colors.error,
  },
  errorText: {
    color: Colors.error,
    fontSize: 12,
    marginTop: 4,
  },
  charCount: {
    fontSize: 11,
    color: "#999",
    textAlign: "right",
    marginTop: 2,
  },
  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.lightGray,
    backgroundColor: Colors.white,
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryChipText: {
    fontSize: 13,
    color: Colors.text,
  },
  categoryChipTextActive: {
    color: Colors.white,
    fontWeight: "600",
  },
  button: {
    backgroundColor: Colors.accent,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 24,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: "bold",
  },
});
