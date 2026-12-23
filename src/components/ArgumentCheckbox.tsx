import React from 'react';
import Form from 'react-bootstrap/Form';

type ArgumentCheckboxProps = {
    field: string;
    value?: string; // "yes" or "no"
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

// A yes/no automation setting
export const ArgumentCheckbox: React.FC<ArgumentCheckboxProps> = ({ field, value, onChange }) => (
    <Form.Group controlId={`argument-${field.replace(/ /g, '-')}`}>
        <Form.Check
            type="checkbox"
            name={field}
            label={<span style={{ textTransform: 'capitalize' }}>{field}</span>}
            checked={value === 'yes'}
            onChange={onChange}
        />
        {field === 'annual pass rate' && (
            <Form.Text>Only tick this if you have a Universal Annual Pass. Otherwise you may see prices you can't book.</Form.Text>
        )}
    </Form.Group>
);
