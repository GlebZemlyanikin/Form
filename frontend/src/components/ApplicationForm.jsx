import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { submitApplication } from '../services/api';
import { useState } from 'react';
import { IMaskInput } from 'react-imask';

const schema = yup.object({
    fullName: yup.string().trim().required('Укажите ФИО'),
    phone: yup
        .string()
        .required('Укажите номер телефона')
        .matches(/^[+\d\s().-]{7,}$/, 'Некорректный номер телефона'),
    description: yup.string().max(2000, 'Слишком длинное описание').optional(),
});

export default function ApplicationForm() {
    const [success, setSuccess] = useState('');
    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isSubmitting },
        reset,
    } = useForm({ resolver: yupResolver(schema) });

    async function onSubmit(values) {
        setSuccess('');
        await submitApplication({
            fullName: values.fullName,
            phone: values.phone,
            description: values.description || '',
        });
        setSuccess('Заявка успешно отправлена!');
        reset();
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="form">
            <div className="field">
                <label>ФИО</label>
                <input
                    type="text"
                    placeholder="Иванов Иван Иванович"
                    {...register('fullName')}
                />
                {errors.fullName && (
                    <span className="error">{errors.fullName.message}</span>
                )}
            </div>
            <div className="field">
                <label>Телефон</label>
                <Controller
                    name="phone"
                    control={control}
                    render={({ field }) => (
                        <IMaskInput
                            value={field.value || ''}
                            onAccept={(val) => field.onChange(val)}
                            inputRef={field.ref}
                            onBlur={field.onBlur}
                            mask={[
                                { mask: '+{7} (000) 000-00-00' },
                                { mask: '8 (000) 000-00-00' },
                            ]}
                            dispatch={(appended, dynamicMasked) => {
                                const digits = (
                                    dynamicMasked.value + appended
                                ).replace(/\D/g, '');
                                if (digits.startsWith('8'))
                                    return dynamicMasked.compiledMasks[1];
                                return dynamicMasked.compiledMasks[0];
                            }}
                            placeholder={'+7 (___) ___-__-__'}
                            inputMode="tel"
                        />
                    )}
                />
                {errors.phone && (
                    <span className="error">{errors.phone.message}</span>
                )}
            </div>
            <div className="field">
                <label>Опишите вашу проблему</label>
                <textarea
                    rows={4}
                    placeholder="Текст"
                    {...register('description')}
                />
                {errors.description && (
                    <span className="error">{errors.description.message}</span>
                )}
            </div>
            <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Отправка...' : 'Отправить'}
            </button>
            {success && <div className="success">{success}</div>}
        </form>
    );
}
