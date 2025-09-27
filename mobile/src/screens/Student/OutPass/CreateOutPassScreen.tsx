import React from 'react';
import { View, Switch, Button } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { outPassSchema, OutPassFormValues } from '../../../validation/outpass';
import { useOutPassStore } from '../../../store/outpass';
import { Text } from '../../../components/outpass/Text';

export function CreateOutPassScreen(): JSX.Element {
  const { create } = useOutPassStore();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<OutPassFormValues>({
    resolver: zodResolver(outPassSchema),
    defaultValues: {
      hostelId: '',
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
    <View style={{ flex: 1, padding: 16, gap: 16 }}>
      <View>
        <Text>Hostel ID</Text>
        <TextInput
          placeholder="Enter hostel ID"
          onChangeText={(text) => setValue('hostelId', text)}
          style={styles.input}
        />
        {errors.hostelId ? <Text color="danger">{errors.hostelId.message}</Text> : null}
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

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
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
        <TextInput
          placeholder="Optional note"
          onChangeText={(text) => setValue('note', text)}
          style={[styles.input, { height: 100 }]} 
          multiline
        />
        {errors.note ? <Text color="danger">{errors.note.message}</Text> : null}
      </View>

      <Button title="Submit" onPress={onSubmit} disabled={isSubmitting} />
    </View>
  );
}

import { TextInput, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: '#D0D4DD',
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
  },
});
