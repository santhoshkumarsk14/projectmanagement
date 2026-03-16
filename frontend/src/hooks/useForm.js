import { useState } from 'react';

/**
 * Form Hook
 * Provides form state management and validation
 */
export function useForm(initialValues = {}, validationRules = {}) {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const validate = (fieldName, value) => {
        const rules = validationRules[fieldName];
        if (!rules) return '';

        // Required validation
        if (rules.required && !value) {
            return rules.requiredMessage || 'This field is required';
        }

        // Min length validation
        if (rules.minLength && value.length < rules.minLength) {
            return rules.minLengthMessage || `Minimum ${rules.minLength} characters required`;
        }

        // Max length validation
        if (rules.maxLength && value.length > rules.maxLength) {
            return rules.maxLengthMessage || `Maximum ${rules.maxLength} characters allowed`;
        }

        // Email validation
        if (rules.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            return rules.emailMessage || 'Invalid email address';
        }

        // Pattern validation
        if (rules.pattern && !rules.pattern.test(value)) {
            return rules.patternMessage || 'Invalid format';
        }

        // Custom validation
        if (rules.custom) {
            return rules.custom(value, values);
        }

        return '';
    };

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;
        const newValue = type === 'checkbox' ? checked : value;

        setValues((prev) => ({
            ...prev,
            [name]: newValue,
        }));

        // Validate on change if field was touched
        if (touched[name]) {
            const error = validate(name, newValue);
            setErrors((prev) => ({
                ...prev,
                [name]: error,
            }));
        }
    };

    const handleBlur = (event) => {
        const { name, value } = event.target;

        setTouched((prev) => ({
            ...prev,
            [name]: true,
        }));

        const error = validate(name, value);
        setErrors((prev) => ({
            ...prev,
            [name]: error,
        }));
    };

    const handleSubmit = async (onSubmit) => {
        return async (event) => {
            event.preventDefault();
            setIsSubmitting(true);

            // Validate all fields
            const newErrors = {};
            Object.keys(validationRules).forEach((fieldName) => {
                const error = validate(fieldName, values[fieldName]);
                if (error) {
                    newErrors[fieldName] = error;
                }
            });

            setErrors(newErrors);

            // If no errors, submit
            if (Object.keys(newErrors).length === 0) {
                try {
                    await onSubmit(values);
                } catch (error) {
                    console.error('Form submission error:', error);
                } finally {
                    setIsSubmitting(false);
                }
            } else {
                setIsSubmitting(false);
            }
        };
    };

    const reset = () => {
        setValues(initialValues);
        setErrors({});
        setTouched({});
        setIsSubmitting(false);
    };

    const setFieldValue = (name, value) => {
        setValues((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const setFieldError = (name, error) => {
        setErrors((prev) => ({
            ...prev,
            [name]: error,
        }));
    };

    return {
        values,
        errors,
        touched,
        isSubmitting,
        handleChange,
        handleBlur,
        handleSubmit,
        reset,
        setFieldValue,
        setFieldError,
    };
}

export default useForm;
