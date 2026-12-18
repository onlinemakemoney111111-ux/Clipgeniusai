import React, { useState } from 'react';
import {
  SafeAreaView, View, Text, TextInput, TouchableOpacity,
  ScrollView, StyleSheet, ActivityIndicator, Alert
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { StatusBar } from 'expo-status-bar';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:8000';

export default function App() {
  const [lang, setLang] = useState('en');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [pickedFile, setPickedFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [jobId, setJobId] = useState('');

  const copy = lang === 'en' ? {
    tagline: 'Turn long videos into standout Shorts.',
    import: 'START WITH A VIDEO',
    youtube: 'YouTube video URL',
    placeholder: 'Paste your YouTube link here',
    or: 'OR',
    upload: 'Choose video from phone',
    uploadHint: 'MP4, MOV and other supported video files',
    generate: 'GENERATE SHORTS',
    features: 'WHAT AI WILL DO',
    f1: 'Find engaging moments',
    f2: 'Create vertical 9:16 clips',
    f3: 'Prepare captions and smart cuts',
    history: 'RECENT PROJECTS',
    empty: 'Your projects will appear here.',
    ready: 'Selected',
    working: 'Sending video to server…',
    urlRequired: 'Paste a YouTube URL first.',
    selectFirst: 'Choose a video or paste a YouTube URL.',
    success: 'Request received. AI processing will be connected in the next build.',
    error: 'Could not reach the server. Check API URL and backend.',
    language: 'हिंदी'
  } : {
    tagline: 'लंबी वीडियो से शानदार Shorts बनाएं।',
    import: 'वीडियो से शुरुआत करें',
    youtube: 'YouTube वीडियो लिंक',
    placeholder: 'यहां YouTube लिंक डालें',
    or: 'या',
    upload: 'मोबाइल से वीडियो चुनें',
    uploadHint: 'MP4, MOV और अन्य समर्थित वीडियो',
    generate: 'SHORTS बनाएं',
    features: 'AI क्या करेगा',
    f1: 'बेहतरीन सीन खोजेगा',
    f2: '9:16 वर्टिकल क्लिप बनाएगा',
    f3: 'कैप्शन और स्मार्ट कट तैयार करेगा',
    history: 'हाल के प्रोजेक्ट',
    empty: 'आपके प्रोजेक्ट यहां दिखाई देंगे।',
    ready: 'चुनी गई वीडियो',
    working: 'वीडियो सर्वर पर भेजी जा रही है…',
    urlRequired: 'पहले YouTube लिंक डालें।',
    selectFirst: 'वीडियो चुनें या YouTube लिंक डालें।',
    success: 'रिक्वेस्ट मिल गई। AI प्रोसेसिंग अगले बिल्ड में जोड़ी जाएगी।',
    error: 'सर्वर से कनेक्शन नहीं हुआ। API URL और Backend जांचें।',
    language: 'English'
  };

  async function chooseVideo() {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['video/*'],
      copyToCacheDirectory: true
    });
    if (!result.canceled && result.assets?.length) {
      setPickedFile(result.assets[0]);
      setStatus('');
    }
  }

  async function generate() {
    if (!pickedFile && !youtubeUrl.trim()) {
      Alert.alert('ClipGenius AI', copy.selectFirst);
      return;
    }
    setBusy(true);
    setStatus(copy.working);
    try {
      let response;
      if (pickedFile) {
        const form = new FormData();
        form.append('file', {
          uri: pickedFile.uri,
          name: pickedFile.name || 'video.mp4',
          type: pickedFile.mimeType || 'video/mp4'
        });
        response = await fetch(`${API_URL}/api/jobs/upload`, {
          method: 'POST',
          body: form
        });
      } else {
        response = await fetch(`${API_URL}/api/jobs/youtube`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: youtubeUrl.trim() })
        });
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setJobId(data.job_id || '');
      setStatus(`${copy.success}${data.job_id ? `  ID: ${data.job_id}` : ''}`);
    } catch (e) {
      setStatus(copy.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={s.container}>
        <View style={s.top}>
          <View style={s.logo}><Text style={s.logoText}>CG</Text></View>
          <View style={{flex: 1}}>
            <Text style={s.brand}>ClipGenius <Text style={s.ai}>AI</Text></Text>
            <Text style={s.tagline}>{copy.tagline}</Text>
          </View>
          <TouchableOpacity style={s.lang} onPress={() => setLang(lang === 'en' ? 'hi' : 'en')}>
            <Text style={s.langText}>{copy.language}</Text>
          </TouchableOpacity>
        </View>

        <View style={s.hero}>
          <Text style={s.eyebrow}>AI VIDEO STUDIO</Text>
          <Text style={s.heroTitle}>Long video.{'\n'}<Text style={s.purple}>Best moments.</Text>{'\n'}Shorts ready.</Text>
          <Text style={s.heroSub}>{copy.tagline}</Text>
          <View style={s.pills}>
            <Text style={s.pill}>✦ AI SCENE FINDER</Text>
            <Text style={s.pill}>9:16 EXPORT</Text>
          </View>
        </View>

        <Text style={s.section}>{copy.import}</Text>
        <View style={s.card}>
          <Text style={s.label}>{copy.youtube}</Text>
          <TextInput
            value={youtubeUrl}
            onChangeText={(v) => { setYoutubeUrl(v); if (v) setPickedFile(null); }}
            placeholder={copy.placeholder}
            placeholderTextColor="#77758A"
            autoCapitalize="none"
            style={s.input}
          />
          <Text style={s.or}>{copy.or}</Text>
          <TouchableOpacity style={s.upload} onPress={chooseVideo}>
            <Text style={s.uploadIcon}>＋</Text>
            <View style={{flex: 1}}>
              <Text style={s.uploadTitle}>{copy.upload}</Text>
              <Text style={s.uploadHint}>{pickedFile ? `${copy.ready}: ${pickedFile.name}` : copy.uploadHint}</Text>
            </View>
            <Text style={s.chevron}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.generate, busy && {opacity: 0.65}]} onPress={generate} disabled={busy}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.generateText}>{copy.generate}  →</Text>}
          </TouchableOpacity>
          {!!status && <Text style={s.status}>{status}</Text>}
        </View>

        <Text style={s.section}>{copy.features}</Text>
        <View style={s.featureGrid}>
          {[[ '✧', copy.f1 ], [ '▣', copy.f2 ], [ '≋', copy.f3 ]].map(([icon, label]) => (
            <View key={label} style={s.feature}>
              <Text style={s.featureIcon}>{icon}</Text>
              <Text style={s.featureText}>{label}</Text>
            </View>
          ))}
        </View>

        <View style={s.historyHead}>
          <Text style={s.section}>{copy.history}</Text>
          <Text style={s.muted}>0 PROJECTS</Text>
        </View>
        <View style={s.empty}>
          <Text style={s.emptyIcon}>▤</Text>
          <Text style={s.emptyText}>{copy.empty}</Text>
          {!!jobId && <Text style={s.job}>Latest Job: {jobId}</Text>}
        </View>
        <Text style={s.footer}>CLIPGENIUS AI  •  CREATE MORE, EDIT LESS</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#090812' },
  container: { padding: 20, paddingBottom: 42 },
  top: { flexDirection: 'row', alignItems: 'center', marginBottom: 26, gap: 12 },
  logo: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#7138D8', alignItems: 'center', justifyContent: 'center' },
  logoText: { color: '#fff', fontWeight: '900', fontSize: 17 },
  brand: { color: '#fff', fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
  ai: { color: '#B68AFF' },
  tagline: { color: '#9B98AA', fontSize: 11, marginTop: 3 },
  lang: { borderColor: '#403454', borderWidth: 1, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 11 },
  langText: { color: '#D7C4FF', fontWeight: '700', fontSize: 11 },
  hero: { backgroundColor: '#171127', borderRadius: 24, padding: 22, borderWidth: 1, borderColor: '#382454', marginBottom: 28 },
  eyebrow: { color: '#C29BFF', fontSize: 10, fontWeight: '900', letterSpacing: 2, marginBottom: 14 },
  heroTitle: { color: '#fff', fontSize: 34, lineHeight: 39, fontWeight: '900', letterSpacing: -1.2 },
  purple: { color: '#B78AFF' },
  heroSub: { color: '#B7B1C5', marginTop: 12, fontSize: 13 },
  pills: { flexDirection: 'row', gap: 8, marginTop: 18, flexWrap: 'wrap' },
  pill: { color: '#D8C5FF', backgroundColor: '#302047', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7, fontSize: 9, fontWeight: '800' },
  section: { color: '#fff', fontSize: 13, fontWeight: '900', letterSpacing: 1.1, marginBottom: 13, marginTop: 2 },
  card: { backgroundColor: '#14121E', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#292536', marginBottom: 28 },
  label: { color: '#C7C2D2', fontWeight: '700', fontSize: 12, marginBottom: 9 },
  input: { backgroundColor: '#0C0B13', color: '#fff', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#393344', fontSize: 13 },
  or: { color: '#777184', textAlign: 'center', fontSize: 10, fontWeight: '800', marginVertical: 14 },
  upload: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#201A2D', borderWidth: 1, borderColor: '#493564', borderStyle: 'dashed', borderRadius: 14, padding: 13, gap: 12 },
  uploadIcon: { color: '#C7A7FF', fontSize: 25, fontWeight: '300' },
  uploadTitle: { color: '#F5F0FF', fontWeight: '800', fontSize: 12 },
  uploadHint: { color: '#9992A8', fontSize: 10, marginTop: 4 },
  chevron: { color: '#C7A7FF', fontSize: 24 },
  generate: { backgroundColor: '#783FE0', borderRadius: 14, alignItems: 'center', justifyContent: 'center', padding: 16, marginTop: 15, minHeight: 52 },
  generateText: { color: '#fff', fontWeight: '900', letterSpacing: 0.7, fontSize: 12 },
  status: { color: '#D5C2F5', fontSize: 11, lineHeight: 17, marginTop: 12 },
  featureGrid: { gap: 9, marginBottom: 27 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#14121E', borderRadius: 13, padding: 14, borderWidth: 1, borderColor: '#292536' },
  featureIcon: { color: '#BD91FF', fontSize: 21, width: 27, textAlign: 'center' },
  featureText: { color: '#E7E2EF', fontSize: 12, fontWeight: '700' },
  historyHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  muted: { color: '#777184', fontSize: 9, fontWeight: '800', marginBottom: 13 },
  empty: { borderWidth: 1, borderColor: '#292536', borderStyle: 'dashed', borderRadius: 18, padding: 24, alignItems: 'center', backgroundColor: '#11101A' },
  emptyIcon: { color: '#7E6A9F', fontSize: 28, marginBottom: 8 },
  emptyText: { color: '#9690A3', fontSize: 11, textAlign: 'center' },
  job: { color: '#C8A9FF', fontSize: 10, marginTop: 10 },
  footer: { color: '#5E586B', textAlign: 'center', fontSize: 8, letterSpacing: 1.3, marginTop: 28 }
});
