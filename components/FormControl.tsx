import React, { FC, ChangeEvent } from 'react';
import type { FormData } from '../types';

interface FormControlProps<T> {
  label: string;
  value: T;
  onChange: (e: ChangeEvent<HTMLSelectElement | HTMLInputElement>) => void;
  options?: T[];
  name: keyof FormData;
  type?: 'select' | 'slider';
  disabled?: boolean;
  min?: number;
  max?: number;
  step?: number;
}

const FormControl = <T extends string | number,>({
  label,
  value,
  onChange,
  options,
  name,
  type = 'select',
  disabled = false,
  min,
  max,
  step,
}: FormControlProps<T>) => (
  <div className="w-full">
    <label
      htmlFor={name}
      className="block mb-2 text-sm font-medium text-gray-300"
    >
      {label}
    </label>
    {type === 'select' ? (
      <select
        id={name}
        name={name}
        value={value as string}
        onChange={onChange}
        disabled={disabled}
        className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-purple-500 focus:border-purple-500 block w-full p-2.5 transition duration-200"
      >
        {options?.map((option) => (
          <option key={String(option)} value={String(option)}>
            {String(option)}
          </option>
        ))}
      </select>
    ) : (
      <div className="flex items-center space-x-4">
        <input
          id={name}
          name={name}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value as number}
          onChange={onChange}
          disabled={disabled}
          className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer disabled:cursor-not-allowed [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-purple-500"
        />
        <span className="text-sm font-mono text-gray-400 w-16 text-center">
          {Number(value).toFixed(2)}
        </span>
      </div>
    )}
  </div>
);

export default FormControl;
