import React from 'react';
import { View, Text as RNText, StyleSheet, Pressable, Modal, FlatList } from 'react-native';
import { Text } from '../outpass/Text';

export type Option = {
  label: string;
  value: string;
};

type Props = {
  label: string;
  value?: string;
  onSelect: (value: string) => void;
  options: Option[];
  placeholder?: string;
  error?: string;
};

export function Select({ label, value, onSelect, options, placeholder = 'Select...', error }: Props): JSX.Element {
  const [open, setOpen] = React.useState(false);

  const current = options.find((option) => option.value === value);

  return (
    <View style={styles.wrapper}>
      <Text>{label}</Text>
      <Pressable style={[styles.field, error ? styles.fieldError : undefined]} onPress={() => setOpen(true)}>
        <RNText style={styles.fieldText}>{current?.label ?? placeholder}</RNText>
      </Pressable>
      {error ? <Text color="danger">{error}</Text> : null}

      <Modal visible={open} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text variant="title" style={styles.modalTitle}>
              Choose Hostel
            </Text>
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <SelectOption
                  option={item}
                  onPress={() => {
                    onSelect(item.value);
                    setOpen(false);
                  }}
                />
              )}
              ItemSeparatorComponent={SelectSeparator}
            />
            <Pressable style={styles.closeButton} onPress={() => setOpen(false)}>
              <RNText style={styles.closeText}>Cancel</RNText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

type SelectOptionProps = {
  option: Option;
  onPress: () => void;
};

function SelectOption({ option, onPress }: SelectOptionProps): JSX.Element {
  return (
    <Pressable style={styles.option} onPress={onPress}>
      <RNText>{option.label}</RNText>
    </Pressable>
  );
}

function SelectSeparator(): JSX.Element {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  field: {
    borderWidth: 1,
    borderColor: '#D0D4DD',
    borderRadius: 12,
    padding: 12,
  },
  fieldError: {
    borderColor: '#D91E1E',
  },
  fieldText: {
    color: '#1F2937',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    maxHeight: '70%',
  },
  modalTitle: {
    marginBottom: 12,
  },
  option: {
    paddingVertical: 12,
  },
  separator: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  closeButton: {
    marginTop: 12,
    alignSelf: 'flex-end',
  },
  closeText: {
    color: '#1E56D9',
  },
});

