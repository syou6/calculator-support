import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Switch,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  FlatList,
  TextInput,
  Share,
  Linking
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { themes } from '../utils/themes';

export default function SettingsScreen({ navigation }) {
  const [settings, setSettings] = useState({
    vibration: false,
    sound: false,
    taxRate: 12,
    numberFormat: 'default',
    decimalPlaces: 'default',
    theme: 'pink',
  });
  const [showThemePicker, setShowThemePicker] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const vibration = await AsyncStorage.getItem('vibration');
      const sound = await AsyncStorage.getItem('sound');
      const taxRate = await AsyncStorage.getItem('taxRate');
      const numberFormat = await AsyncStorage.getItem('numberFormat');
      const decimalPlaces = await AsyncStorage.getItem('decimalPlaces');
      const theme = await AsyncStorage.getItem('theme');

      setSettings({
        vibration: vibration === 'true',
        sound: sound === 'true',
        taxRate: taxRate ? parseInt(taxRate) : 12,
        numberFormat: numberFormat || 'default',
        decimalPlaces: decimalPlaces || 'default',
        theme: theme || 'pink',
      });
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSetting = async (key, value) => {
    try {
      await AsyncStorage.setItem(key, String(value));
      setSettings(prev => ({ ...prev, [key]: value }));
    } catch (error) {
      console.error('Error saving setting:', error);
    }
  };

  const handleVibrationToggle = (value) => {
    saveSetting('vibration', value);
  };

  const handleSoundToggle = (value) => {
    saveSetting('sound', value);
  };

  const [showTaxRateModal, setShowTaxRateModal] = useState(false);
  const [tempTaxRate, setTempTaxRate] = useState('');

  const handleTaxRateChange = () => {
    setTempTaxRate(String(settings.taxRate));
    setShowTaxRateModal(true);
  };

  const saveTaxRate = () => {
    const rate = parseFloat(tempTaxRate);
    if (!isNaN(rate) && rate >= 0 && rate <= 100) {
      saveSetting('taxRate', rate);
      setShowTaxRateModal(false);
    } else {
      Alert.alert('エラー', '0〜100の数値を入力してください');
    }
  };

  const handleThemeSelect = (themeName) => {
    saveSetting('theme', themeName);
    setShowThemePicker(false);
  };

  const getThemeDisplayName = () => {
    const theme = themes[settings.theme];
    return theme ? theme.name : 'クラシック';
  };

  return (
    <ScrollView style={styles.container}>
      <Modal
        animationType="slide"
        transparent={true}
        visible={showTaxRateModal}
        onRequestClose={() => setShowTaxRateModal(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowTaxRateModal(false)}
        >
          <TouchableOpacity 
            style={styles.taxModalContent}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>税率設定</Text>
              <TouchableOpacity onPress={() => setShowTaxRateModal(false)}>
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.taxRateSection}>
              <Text style={styles.taxRateLabel}>現在の税率</Text>
              <View style={styles.taxRateInputContainer}>
                <TextInput
                  style={styles.taxRateInput}
                  value={tempTaxRate}
                  onChangeText={setTempTaxRate}
                  keyboardType="decimal-pad"
                  placeholder="10"
                  maxLength={5}
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={saveTaxRate}
                />
                <Text style={styles.percentSign}>%</Text>
              </View>
            </View>
            
            <View style={styles.presetSection}>
              <Text style={styles.presetLabel}>よく使う税率</Text>
              <View style={styles.presetButtons}>
                {[8, 10, 12, 15].map((rate) => (
                  <TouchableOpacity
                    key={rate}
                    style={[
                      styles.presetButton,
                      tempTaxRate === String(rate) && styles.presetButtonActive
                    ]}
                    onPress={() => setTempTaxRate(String(rate))}
                  >
                    <Text style={[
                      styles.presetButtonText,
                      tempTaxRate === String(rate) && styles.presetButtonTextActive
                    ]}>{rate}%</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <TouchableOpacity 
              style={styles.saveButton}
              onPress={saveTaxRate}
            >
              <Text style={styles.saveButtonText}>保存</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={showThemePicker}
        onRequestClose={() => setShowThemePicker(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>テーマを選択</Text>
              <TouchableOpacity onPress={() => setShowThemePicker(false)}>
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={Object.entries(themes)}
              keyExtractor={([key]) => key}
              renderItem={({ item: [key, theme] }) => (
                <TouchableOpacity
                  style={[
                    styles.themeItem,
                    settings.theme === key && styles.themeItemSelected
                  ]}
                  onPress={() => handleThemeSelect(key)}
                >
                  <View style={styles.themePreview}>
                    <View style={[styles.themeColor, { backgroundColor: theme.background }]} />
                    <View style={[styles.themeColor, { backgroundColor: theme.numberButton }]} />
                    <View style={[styles.themeColor, { backgroundColor: theme.operatorButton }]} />
                    <View style={[styles.themeColor, { backgroundColor: theme.acButton }]} />
                  </View>
                  <Text style={styles.themeName}>{theme.name}</Text>
                  {settings.theme === key && (
                    <Ionicons name="checkmark" size={24} color="#007AFF" />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>申請について</Text>
        <View style={styles.item}>
          <Text style={styles.itemText}>電卓</Text>
          <Text style={styles.versionText}>Version 1.6.7</Text>
        </View>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.item} onPress={() => {
          Alert.alert(
            'ヘルプ',
            'この電卓アプリは、シンプルで使いやすい計算機能を提供します。\n\n主な機能:\n• 基本的な計算（加減乗除）\n• パーセント計算\n• 税金計算\n• テーマカスタマイズ\n\nサポート:',
            [
              { text: 'キャンセル', style: 'cancel' },
              { 
                text: 'サポートページを開く', 
                onPress: () => Linking.openURL('https://github.com/syou6/calculator-support')
              }
            ]
          );
        }}>
          <Text style={styles.itemText}>ヘルプ</Text>
          <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.item} onPress={async () => {
          try {
            const result = await Share.share({
              message: 'シンプル電卓 - シンプルで使いやすい電卓アプリ\n\nApp Storeでダウンロード:\nhttps://apps.apple.com/app/simplecalculator',
              title: 'シンプル電卓'
            });
          } catch (error) {
            Alert.alert('エラー', 'シェアできませんでした');
          }
        }}>
          <Text style={styles.itemText}>シェア</Text>
          <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>設定</Text>
        
        <TouchableOpacity style={styles.item} onPress={() => setShowThemePicker(true)}>
          <Text style={styles.itemText}>テーマ</Text>
          <View style={styles.rightContent}>
            <Text style={styles.valueText}>{getThemeDisplayName()}</Text>
            <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
          </View>
        </TouchableOpacity>

        <View style={styles.item}>
          <Text style={styles.itemText}>数値形式</Text>
          <View style={styles.rightContent}>
            <Text style={styles.valueText}>デフォルト</Text>
            <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
          </View>
        </View>

        <View style={styles.item}>
          <Text style={styles.itemText}>小数点以下の桁数</Text>
          <View style={styles.rightContent}>
            <Text style={styles.valueText}>デフォルト</Text>
            <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
          </View>
        </View>

        <View style={styles.item}>
          <Text style={styles.itemText}>バイブレーション</Text>
          <Switch
            value={settings.vibration}
            onValueChange={handleVibrationToggle}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={settings.vibration ? '#007AFF' : '#f4f3f4'}
          />
        </View>

        <View style={styles.item}>
          <Text style={styles.itemText}>音</Text>
          <Switch
            value={settings.sound}
            onValueChange={handleSoundToggle}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={settings.sound ? '#007AFF' : '#f4f3f4'}
          />
        </View>

        <TouchableOpacity style={styles.item} onPress={handleTaxRateChange}>
          <Text style={styles.itemText}>税（%）</Text>
          <View style={styles.rightContent}>
            <Text style={styles.valueText}>{settings.taxRate}</Text>
            <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ダウンロード</Text>
        <TouchableOpacity style={styles.item}>
          <Text style={styles.itemText}>Scientific Calculator</Text>
          <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
        </TouchableOpacity>
        <Text style={styles.downloadText}>Get our 'All-in-one Calculator' app</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  section: {
    marginTop: 20,
    backgroundColor: 'white',
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: '#C8C7CC',
  },
  sectionTitle: {
    fontSize: 13,
    color: '#6D6D72',
    textTransform: 'uppercase',
    marginLeft: 16,
    marginTop: 20,
    marginBottom: 8,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  itemText: {
    fontSize: 17,
    color: '#000000',
  },
  versionText: {
    fontSize: 17,
    color: '#8E8E93',
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  valueText: {
    fontSize: 17,
    color: '#8E8E93',
    marginRight: 8,
  },
  downloadText: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    paddingVertical: 10,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  themeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  themeItemSelected: {
    backgroundColor: '#F0F0F5',
  },
  themePreview: {
    flexDirection: 'row',
    marginRight: 15,
  },
  themeColor: {
    width: 20,
    height: 20,
    borderRadius: 3,
    marginRight: 3,
  },
  themeName: {
    flex: 1,
    fontSize: 17,
    color: '#000',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  taxModalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  taxRateSection: {
    marginVertical: 20,
  },
  taxRateLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    textAlign: 'center',
  },
  taxRateInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  taxRateInput: {
    fontSize: 48,
    fontWeight: 'bold',
    borderBottomWidth: 2,
    borderBottomColor: '#007AFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    minWidth: 120,
    textAlign: 'center',
    color: '#000',
  },
  percentSign: {
    fontSize: 32,
    marginLeft: 10,
    color: '#333',
  },
  presetSection: {
    marginBottom: 20,
  },
  presetLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    textAlign: 'center',
  },
  presetButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  presetButton: {
    backgroundColor: '#F0F0F5',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  presetButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  presetButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  presetButtonTextActive: {
    color: 'white',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  saveButtonText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
  },
});