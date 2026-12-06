import React, { useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, TextInput, Pressable, View } from "react-native";
import { StatusBar } from "expo-status-bar";
type SessionState = "signed-out" | "active" | "expired" | "revoked";
export default function App() {
 const [session,setSession]=useState<SessionState>("signed-out");
 const [name,setName]=useState("Demo account");
 const [bio,setBio]=useState("Synthetic POC profile");
 const [notice,setNotice]=useState("No network or provider is connected. All data is synthetic.");
 const action=(next:SessionState,message:string)=>{setSession(next);setNotice(message);};
 return <SafeAreaView style={s.safe}><StatusBar style="auto"/><ScrollView contentContainerStyle={s.content}>
  <Text style={s.eyebrow}>FYNX 2.0 · PHASE 0</Text><Text style={s.heading}>Expo technical experiment</Text>
  <Text style={s.body}>Small isolated harness; no production navigation or real services.</Text>
  <View style={s.panel}><Text style={s.section}>Mock session lifecycle</Text><Text accessibilityLiveRegion="polite">Session: {session}</Text><View style={s.actions}>
   <Action label="Mock sign in" onPress={()=>action("active","Mock session active. No credentials sent.")}/><Action label="Expire" onPress={()=>action("expired","Session expired locally.")}/><Action label="Revoke" onPress={()=>action("revoked","Session revoked locally.")}/><Action label="Log out" onPress={()=>action("signed-out","Signed out locally.")}/>
  </View></View>
  <View style={s.panel}><Text style={s.section}>Synthetic profile form</Text><Text>Name</Text><TextInput accessibilityLabel="Profile name" value={name} onChangeText={setName} style={s.input}/><Text>Bio</Text><TextInput accessibilityLabel="Profile bio" value={bio} onChangeText={setBio} multiline style={[s.input,s.multiline]}/><Text accessibilityLiveRegion="polite">Preview: {name} — {bio}</Text></View>
  <View style={s.panel}><Text style={s.section}>Harness notice</Text><Text accessibilityLiveRegion="polite">{notice}</Text><Text style={s.muted}>Synthetic identity: user-demo-001</Text></View>
 </ScrollView></SafeAreaView>;
}
function Action({label,onPress}:{label:string;onPress:()=>void}) {return <Pressable accessibilityRole="button" onPress={onPress} style={s.button}><Text style={s.buttonText}>{label}</Text></Pressable>;}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:"#f5f6f8"},content:{padding:20,gap:16},eyebrow:{fontSize:12,fontWeight:"700",letterSpacing:1.2,color:"#596579"},heading:{fontSize:26,fontWeight:"700",color:"#151923"},body:{fontSize:16,lineHeight:24,color:"#40495a"},panel:{backgroundColor:"#fff",borderRadius:14,padding:16,gap:10},section:{fontSize:18,fontWeight:"700",color:"#151923"},actions:{flexDirection:"row",flexWrap:"wrap",gap:8},button:{minHeight:44,justifyContent:"center",paddingHorizontal:12,borderRadius:9,backgroundColor:"#202b3d"},buttonText:{color:"#fff",fontWeight:"600"},input:{minHeight:44,borderWidth:1,borderColor:"#aab3c1",borderRadius:8,padding:10,color:"#151923"},multiline:{minHeight:80,textAlignVertical:"top"},muted:{fontSize:12,color:"#687386"}});
