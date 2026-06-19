import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';

const ROLE_OPTIONS = ['PASSENGER', 'DRIVER'];

export default function App() {
  const [selectedRole, setSelectedRole] = useState('PASSENGER');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sawari Mobile</Text>
      <Text style={styles.subtitle}>Passenger + Driver modules in one app.</Text>
      <View style={styles.roleContainer}>
        {ROLE_OPTIONS.map((role) => (
          <Pressable
            key={role}
            onPress={() => setSelectedRole(role)}
            style={[
              styles.roleButton,
              selectedRole === role && styles.roleButtonActive,
            ]}
          >
            <Text style={[styles.roleText, selectedRole === role && styles.roleTextActive]}>{role}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{selectedRole} Module</Text>
        <Text style={styles.cardBody}>
          This app will branch into {selectedRole === 'PASSENGER' ? 'passenger booking flows' : 'driver availability and live ride updates'}.
        </Text>
      </View>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fb',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#555',
    marginBottom: 24,
    textAlign: 'center',
  },
  roleContainer: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  roleButton: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: '#e0e7ff',
    marginHorizontal: 6,
  },
  roleButtonActive: {
    backgroundColor: '#2563eb',
  },
  roleText: {
    color: '#1e3a8a',
    fontWeight: '600',
  },
  roleTextActive: {
    color: '#fff',
  },
  card: {
    width: '100%',
    padding: 22,
    borderRadius: 18,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  cardBody: {
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
  },
});
