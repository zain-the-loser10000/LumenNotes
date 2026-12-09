/**
 * @file SearchBar.utility.jsx
 * @module Components/SearchBar
 * @description Pill search field built on InputField, with the menu button
 * inside on the left and a clear button while there is text.
 */

import React, { memo, useCallback, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import InputField from '../input-field/InputField.utility';
import MenuButton from '../menu-button/MenuButton.utility';
import { spacing, borderRadius } from '../../../styles/Themes';
import { useTone } from '../../custom-hooks/tone/useTone.hook';

/**
 * Memoized: pass stable `onChangeText` and `onMenuPress` references.
 *
 * @param {object} props
 * @param {string} props.value
 * @param {(text: string) => void} props.onChangeText
 * @param {() => void} props.onMenuPress
 * @param {string} [props.placeholder]
 * @param {number} [props.height=46] - 46 fits the 44pt menu button exactly.
 */
const SearchBar = ({
  value,
  onChangeText,
  onMenuPress,
  placeholder = 'Search notes',
  height = 46,
}) => {
  const { field, fieldBorder, fieldText, fieldMuted } = useTone();
  const fieldStyle = useMemo(
    () => [styles.field, { backgroundColor: field, borderColor: fieldBorder }],
    [field, fieldBorder],
  );
  const inputStyle = useMemo(() => ({ color: fieldText }), [fieldText]);
  const menu = useMemo(
    () => <MenuButton plain onPress={onMenuPress} />,
    [onMenuPress],
  );
  const clear = useCallback(() => onChangeText(''), [onChangeText]);

  return (
    <InputField
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      accessibilityLabel={placeholder}
      leftIcon={menu}
      rightIconName={value ? 'close-circle' : undefined}
      onRightIconPress={clear}
      returnKeyType="search"
      autoCorrect={false}
      placeholderTextColor={fieldMuted}
      height={height}
      style={styles.container}
      fieldStyle={fieldStyle}
      inputStyle={inputStyle}
    />
  );
};

export default memo(SearchBar);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: 'auto',
    marginVertical: 0,
  },

  field: {
    borderRadius: borderRadius.circle,
    paddingLeft: spacing(0.75),
    paddingRight: spacing(0.5),
  },
});
