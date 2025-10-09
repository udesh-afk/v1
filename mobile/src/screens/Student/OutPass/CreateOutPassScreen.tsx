import React, { useEffect } from 'react';
import { View, Switch, Button, StyleSheet, TextInput, ActivityIndicator } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { outPassSchema, OutPassFormValues } from '../../../validation/outpass';
import { useOutPassStore } from '../../../store/outpass';
import { useHostelStore } from '../../../store/hostel';
import { useCampusStore } from '../../../store/campus';
import { Text } from '../../../components/outpass/Text';
import { Select } from '../../../components/common/Select';

export function CreateOutPassScreen(): JSX.Element {
  const { create } = useOutPassStore();
  const { hostels, load: loadHostels, loading: hostelsLoading, error: hostelError } = useHostelStore();
  const { campuses, load: loadCampuses, loading: campusesLoading, error: campusError } = useCampusStore();

  useEffect(() => {
    loadCampuses().catch(() => null);
    loadHostels().catch(() => null);
  }, [loadCampuses, loadHostels]);
  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<OutPassFormValues>({
    resolver: zodResolver(outPassSchema),
    defaultValues: {
      hostelId: '',
      campusId: '',
      reason: 'normal',
      overnight: false,
      validUntil: '',
      note: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    await create({
      hostelId: values.hostelId,
      reason: values.reason,
      overnight: values.overnight,
      validUntil: values.validUntil,
      note: values.note,
    });
  });

  return (
    <View style={styles.container}>
      <View>
        {campusesLoading ? (
          <ActivityIndicator />
        ) : (
          <Select
            label="Campus"
            value={watch('campusId')}
            onSelect={(value) => {
              setValue('campusId', value);
              setValue('hostelId', '');
              loadHostels(value).catch(() => null);
            }}
            options={campuses.map((campus) => ({ label: campus.name, value: campus.id }))}
            placeholder="Choose a campus"
            error={campusError}
          />
        )}
      </View>

      <View>
        {hostelsLoading ? (
          <ActivityIndicator />
        ) : (
          <Select
            label="Hostel"
            value={watch('hostelId')}
            onSelect={(value) => setValue('hostelId', value)}
            options={hostels.map((hostel) => ({ label: hostel.name, value: hostel.id }))}
            placeholder="Choose a hostel"
            error={errors.hostelId?.message ?? hostelError}
          />
        )}
      </View>

      <View>
        <Text>Reason</Text>
        <TextInput
          placeholder="normal | leave | sick"
          onChangeText={(text) => setValue('reason', text as OutPassFormValues['reason'])}
          style={styles.input}
        />
        {errors.reason ? <Text color="danger">{errors.reason.message}</Text> : null}
      </View>

      <View style={styles.switchRow}>
        <Text>Overnight?</Text>
        <Switch value={watch('overnight')} onValueChange={(value) => setValue('overnight', value)} />
      </View>

      <View>
        <Text>Valid Until</Text>
        <TextInput
          placeholder="YYYY-MM-DDTHH:mm:ssZ"
          onChangeText={(text) => setValue('validUntil', text)}
          style={styles.input}
        />
        {errors.validUntil ? <Text color="danger">{errors.validUntil.message}</Text> : null}
      </View>

      <View>
        <Text>Note</Text>
        <TextInput placeholder="Optional note" onChangeText={(text) => setValue('note', text)} style={[styles.input, styles.noteInput]} multiline />
        {errors.note ? <Text color="danger">{errors.note.message}</Text> : null}
      </View>

      <Button title="Submit" onPress={onSubmit} disabled={isSubmitting} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D0D4DD',
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  noteInput: {
    height: 100,
  },
});
