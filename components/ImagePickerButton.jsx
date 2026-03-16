import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../constants/theme";

export default function ImagePickerButton({ imageUri, onImageSelected, onImageRemoved }) {
  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please allow access to your photo library."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.3,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const base64Uri = `data:image/jpeg;base64,${asset.base64}`;
      onImageSelected(base64Uri);
    }
  }

  async function takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please allow access to your camera."
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.3,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const base64Uri = `data:image/jpeg;base64,${asset.base64}`;
      onImageSelected(base64Uri);
    }
  }

  function handlePress() {
    if (Platform.OS === "web") {
      pickImage();
      return;
    }
    Alert.alert("Add Image", "Choose an option", [
      { text: "Take Photo", onPress: takePhoto },
      { text: "Choose from Library", onPress: pickImage },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  if (imageUri) {
    return (
      <View style={styles.previewContainer}>
        <Image source={{ uri: imageUri }} style={styles.preview} />
        <View style={styles.previewActions}>
          <TouchableOpacity style={styles.changeButton} onPress={handlePress}>
            <Ionicons name="camera-outline" size={18} color={Colors.white} />
            <Text style={styles.changeText}>Change</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.removeButton}
            onPress={onImageRemoved}
          >
            <Ionicons name="trash-outline" size={18} color={Colors.white} />
            <Text style={styles.changeText}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <TouchableOpacity style={styles.picker} onPress={handlePress}>
      <Ionicons name="image-outline" size={40} color={Colors.secondary} />
      <Text style={styles.pickerText}>Add Image (optional)</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  picker: {
    borderWidth: 2,
    borderColor: Colors.lightGray,
    borderStyle: "dashed",
    borderRadius: 12,
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 12,
  },
  pickerText: {
    color: Colors.secondary,
    marginTop: 8,
    fontSize: 14,
  },
  previewContainer: {
    marginVertical: 12,
    borderRadius: 12,
    overflow: "hidden",
  },
  preview: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
  },
  previewActions: {
    flexDirection: "row",
    position: "absolute",
    bottom: 8,
    right: 8,
    gap: 8,
  },
  changeButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  removeButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(220,53,69,0.8)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  changeText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: "600",
  },
});
