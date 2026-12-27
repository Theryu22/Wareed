import React, { useContext, useRef, useState } from "react";
import {
  ActivityIndicator, Alert, Keyboard, KeyboardAvoidingView, Platform,
  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { ref, update } from "firebase/database";
import { UserContext } from "../context/UserContext";
import { database, auth } from "../firebase/firebaseConfig";

const bloodRows = [["A+", "B+", "AB+", "O+"], ["A-", "B-", "AB-", "O-"]];
const accent = "#4cc9f0";
const muted = "#bcc4d9";

function normalizeAge(value) {
  return value.trim().replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15));
}

function FieldError({ message }) {
  return message ? <Text accessibilityRole="alert" style={styles.error}>{message}</Text> : null;
}

export default function UserFormScreen({ navigation, route }) {
  const editing = route?.params?.editing === true;
  const { userName, age: savedAge, bloodType, setUserName, setBloodType, setAge } = useContext(UserContext);
  const [name, setName] = useState(editing ? userName : "");
  const [age, setAgeInput] = useState(editing ? String(savedAge || "") : "");
  const [blood, setBlood] = useState(editing ? bloodType : "");
  const [focused, setFocused] = useState(null);
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const nameRef = useRef(null);
  const ageRef = useRef(null);
  const pending = useRef(false);

  const years = normalizeAge(age);
  const nameError = !name.trim() && "أدخل اسمك الكامل";
  const ageError = (!/^\d{2,3}$/.test(years) || Number(years) < 18 || Number(years) > 100)
    && "أدخل عمرًا بين ١٨ و١٠٠ سنة";
  const bloodError = !blood && "اختر فصيلة دمك";

  async function handleSubmit() {
    if (pending.current) return;
    setAttempted(true);
    if (nameError) return nameRef.current?.focus();
    if (ageError) return ageRef.current?.focus();
    Keyboard.dismiss();
    if (bloodError) return;

    const uid = auth.currentUser?.uid;
    if (!uid) {
      Alert.alert("انتهت الجلسة", "سجّل دخولك من جديد لإكمال ملفك.", [
        { text: "تسجيل الدخول", onPress: () => navigation.replace("SignIn") },
      ]);
      return;
    }

    pending.current = true;
    setSaving(true);
    const profile = { name: name.trim(), age: String(Number(years)), bloodType: blood };
    try {
      // Preserve email and createdAt written by SignUpScreen.
      await update(ref(database, `Info/${uid}`), profile);
    } catch {
      pending.current = false;
      setSaving(false);
      Alert.alert("تعذّر الحفظ", "بياناتك ما زالت في النموذج. حاول مرة أخرى.");
      return;
    }
    setUserName(profile.name);
    setAge(profile.age);
    setBloodType(profile.bloodType);
    if (editing) navigation.goBack();
    else navigation.reset({ index: 0, routes: [{ name: "MainApp" }] });
  }

  const fieldStyle = (key, error) => [
    styles.field, focused === key && styles.focused, attempted && error && styles.invalid,
  ];

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.form}>
            <View style={styles.header}>
              <View style={styles.badge}>
                <Ionicons name="water" size={30} color={accent} />
              </View>
              <View style={styles.heading}>
                <Text accessibilityRole="header" style={styles.title}>{editing ? "تعديل بياناتي" : "أكمل ملفك الشخصي"}</Text>
                <Text style={styles.subtitle}>أدخل بياناتك واختر فصيلة دمك للمتابعة</Text>
              </View>
            </View>

            <Text style={styles.label}>الاسم الكامل</Text>
            <View style={fieldStyle("name", nameError)}>
              <Ionicons name="person-outline" size={21} color={focused === "name" ? accent : muted} />
              <TextInput
                ref={nameRef}
                accessibilityLabel="الاسم الكامل"
                style={styles.input}
                placeholder="مثال: أحمد محمد"
                placeholderTextColor="#a2abc4"
                value={name}
                editable={!saving}
                onChangeText={setName}
                autoComplete="name"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={() => ageRef.current?.focus()}
                onFocus={() => setFocused("name")}
                onBlur={() => setFocused(null)}
              />
            </View>
            <FieldError message={attempted && nameError} />

            <Text style={styles.label}>العمر</Text>
            <View style={fieldStyle("age", ageError)}>
              <Ionicons name="calendar-outline" size={21} color={focused === "age" ? accent : muted} />
              <TextInput
                ref={ageRef}
                accessibilityLabel="العمر بالسنوات"
                style={styles.input}
                placeholder="من ١٨ إلى ١٠٠"
                placeholderTextColor="#a2abc4"
                keyboardType="number-pad"
                returnKeyType="done"
                value={age}
                editable={!saving}
                onChangeText={setAgeInput}
                onFocus={() => setFocused("age")}
                onBlur={() => setFocused(null)}
              />
              <Text style={styles.unit}>سنة</Text>
            </View>
            <FieldError message={attempted && ageError} />

            <Text style={styles.label}>فصيلة الدم</Text>
            <View accessibilityRole="radiogroup" accessibilityLabel="فصيلة الدم" style={styles.grid}>
              {bloodRows.map(row => (
                <View key={row[0]} style={styles.row}>
                  {row.map(type => {
                    const selected = blood === type;
                    return (
                      <TouchableOpacity
                        key={type}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: selected, disabled: saving }}
                        accessibilityLabel={type.slice(0, -1) + (type.endsWith("+") ? " موجب" : " سالب")}
                        disabled={saving}
                        onPress={() => { Keyboard.dismiss(); setBlood(type); }}
                        style={[styles.option, selected && styles.selected]}
                      >
                        <Text style={[styles.type, selected && styles.selectedText]}>{type}</Text>
                        {selected && <View style={styles.tick}>
                          <Ionicons name="checkmark" size={14} color="#112338" />
                        </View>}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>
            <FieldError message={attempted && bloodError} />

            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ disabled: saving, busy: saving }}
              disabled={saving}
              onPress={handleSubmit}
              style={styles.submit}
            >
              <Text style={styles.submitText}>{saving ? "جارٍ الحفظ…" : editing ? "حفظ التغييرات" : "حفظ ومتابعة"}</Text>
              {saving ? <ActivityIndicator color="#112338" /> :
                <Ionicons name="arrow-back" size={21} color="#112338" />}
            </TouchableOpacity>
            {editing && <TouchableOpacity disabled={saving} accessibilityRole="button" onPress={() => navigation.goBack()}>
              <Text style={{ textAlign: "center", padding: 16, color: accent }}>إلغاء</Text>
            </TouchableOpacity>}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#1a1a2e" },
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 20, paddingVertical: 28 },
  form: { width: "100%", maxWidth: 500, alignSelf: "center", direction: "ltr" },
  header: { flexDirection: "row-reverse", alignItems: "center", gap: 14, marginBottom: 10 },
  badge: { width: 56, height: 56, borderRadius: 20, backgroundColor: "#213750", alignItems: "center", justifyContent: "center" },
  heading: { flex: 1 },
  title: { fontSize: 24, fontWeight: "800", color: "#fff", textAlign: "right" },
  subtitle: { fontSize: 15, color: muted, textAlign: "right", marginTop: 5 },
  label: { marginTop: 22, marginBottom: 9, fontSize: 16, fontWeight: "600", color: "#fff", textAlign: "right" },
  field: {
    flexDirection: "row-reverse", alignItems: "center", gap: 12, paddingHorizontal: 16,
    borderRadius: 15, backgroundColor: "#25263f", borderWidth: 1, borderColor: "#494c69",
  },
  focused: { borderColor: accent },
  invalid: { borderColor: "#ff9ba8" },
  error: { color: "#ffabb6", textAlign: "right", marginTop: 6, fontSize: 14 },
  input: { flex: 1, minHeight: 56, fontSize: 17, textAlign: "right", color: "#fff", paddingHorizontal: 0 },
  unit: { color: muted, fontSize: 15 },
  grid: { gap: 10 },
  row: { flexDirection: "row", gap: 10 },
  option: {
    flex: 1, minHeight: 58, paddingVertical: 12, alignItems: "center", justifyContent: "center",
    borderRadius: 14, borderWidth: 1, borderColor: "#505471", backgroundColor: "#292b46",
  },
  type: { fontSize: 18, fontWeight: "700", color: "#fff", writingDirection: "ltr" },
  selected: { backgroundColor: accent, borderColor: accent },
  selectedText: { color: "#112338" },
  tick: { position: "absolute", top: 1, end: 3 },
  submit: {
    flexDirection: "row-reverse", gap: 10, alignItems: "center", justifyContent: "center",
    backgroundColor: accent, marginTop: 30, borderRadius: 16, minHeight: 56, padding: 14,
  },
  submitText: { fontSize: 18, fontWeight: "800", color: "#112338" },
});
