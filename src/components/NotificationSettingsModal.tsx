import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { frequencyToMs, msToFrequency } from '../utils/notifications';

interface NotificationSettingsModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (frequencyMs: number | undefined) => void;
  currentFrequency?: number;
}

export const NotificationSettingsModal = ({
  visible,
  onClose,
  onSave,
  currentFrequency,
}: NotificationSettingsModalProps) => {
  const initial = currentFrequency
    ? msToFrequency(currentFrequency)
    : { value: 1, unit: 'hours' as const };

  const [value, setValue] = useState(initial.value.toString());
  const [unit, setUnit] = useState(initial.unit);
  const [enabled, setEnabled] = useState(!!currentFrequency);

  const handleSave = () => {
    if (enabled && value.trim()) {
      const numValue = parseInt(value, 10);
      if (numValue > 0) {
        const frequencyMs = frequencyToMs(numValue, unit);
        onSave(frequencyMs);
        onClose();
        return;
      }
    }
    if (!enabled) {
      onSave(undefined);
      onClose();
      return;
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>Notification Settings</Text>

          <View style={styles.toggleContainer}>
            <Text style={styles.label}>Enable Notifications</Text>
            <TouchableOpacity
              style={[styles.toggle, enabled && styles.toggleOn]}
              onPress={() => setEnabled(!enabled)}
            >
              <View
                style={[
                  styles.toggleIndicator,
                  enabled && styles.toggleIndicatorOn,
                ]}
              />
            </TouchableOpacity>
          </View>

          {enabled && (
            <>
              <Text style={styles.label}>Notify every:</Text>
              <View style={styles.frequencyContainer}>
                <TextInput
                  style={styles.frequencyInput}
                  placeholder="Enter number"
                  value={value}
                  onChangeText={setValue}
                  keyboardType="number-pad"
                  placeholderTextColor="#999"
                />
                <Picker
                  style={styles.picker}
                  selectedValue={unit}
                  onValueChange={setUnit}
                >
                  <Picker.Item label="Minutes" value="minutes" />
                  <Picker.Item label="Hours" value="hours" />
                  <Picker.Item label="Days" value="days" />
                </Picker>
              </View>

              <View style={styles.examples}>
                <Text style={styles.examplesTitle}>Quick presets:</Text>
                {[
                  { value: 15, unit: 'minutes' as const, label: '15 mins' },
                  { value: 30, unit: 'minutes' as const, label: '30 mins' },
                  { value: 1, unit: 'hours' as const, label: '1 hour' },
                  { value: 2, unit: 'hours' as const, label: '2 hours' },
                  { value: 4, unit: 'hours' as const, label: '4 hours' },
                ].map(preset => (
                  <TouchableOpacity
                    key={preset.label}
                    style={styles.presetButton}
                    onPress={() => {
                      setValue(preset.value.toString());
                      setUnit(preset.unit);
                    }}
                  >
                    <Text style={styles.presetButtonText}>{preset.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.saveButton]}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 30,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
    color: '#333',
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleOn: {
    backgroundColor: '#4CAF50',
  },
  toggleIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
  },
  toggleIndicatorOn: {
    alignSelf: 'flex-end',
  },
  frequencyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  frequencyInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#333',
  },
  picker: {
    flex: 1,
    height: 50,
  },
  examples: {
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  examplesTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  presetButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
    marginBottom: 6,
  },
  presetButtonText: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '500',
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#333',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
