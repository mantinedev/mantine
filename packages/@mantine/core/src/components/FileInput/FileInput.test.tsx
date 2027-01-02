import { fireEvent } from '@testing-library/react';
import {
  inputDefaultProps,
  inputStylesApiSelectors,
  render,
  screen,
  tests,
  userEvent,
} from '@mantine-tests/core';
import { __InputStylesNames } from '../Input';
import { FileInput, FileInputProps } from './FileInput';

const defaultProps: FileInputProps = {
  ...inputDefaultProps,
  placeholder: 'test-placeholder',
};

const getFileInput = (container: HTMLElement) =>
  container.querySelector('input[type="file"]') as HTMLInputElement;

const selectFiles = (container: HTMLElement, files: File[]) =>
  fireEvent.change(getFileInput(container), { target: { files } });

const file1 = new File(['a'], 'first.png', { type: 'image/png' });
const file2 = new File(['b'], 'second.png', { type: 'image/png' });

describe('@mantine/core/FileInput', () => {
  tests.axe([<FileInput aria-label="test-label" key="1" />]);

  tests.itSupportsSystemProps<FileInputProps, __InputStylesNames | 'placeholder'>({
    component: FileInput,
    props: defaultProps,
    selector: '.mantine-FileInput-root',
    displayName: '@mantine/core/FileInput',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputProps<FileInputProps>({
    component: FileInput,
    props: defaultProps,
    selector: 'button',
  });

  tests.itSupportsSharedInputDefaults<FileInputProps>({
    component: FileInput,
    props: defaultProps,
    componentName: 'FileInput',
  });

  it('calls onChange with selected file and displays its name', () => {
    const spy = jest.fn();
    const { container } = render(<FileInput label="File" onChange={spy} />);
    selectFiles(container, [file1]);
    expect(spy).toHaveBeenCalledWith(file1);
    expect(screen.getByText('first.png')).toBeInTheDocument();
  });

  it('calls onChange with array of files when multiple is set', () => {
    const spy = jest.fn();
    const { container } = render(<FileInput label="File" multiple onChange={spy} />);
    selectFiles(container, [file1, file2]);
    expect(spy).toHaveBeenCalledWith([file1, file2]);
    expect(screen.getByText('first.png, second.png')).toBeInTheDocument();
  });

  it('passes the displayed selection and description to a custom root', () => {
    const CustomInput = FileInput.withProps({ label: 'Document', placeholder: 'Choose' });
    const { container } = render(
      <CustomInput renderRoot={(props) => <button type="button" {...props} />} />
    );
    const input = screen.getByRole('button', { name: 'Document' });
    expect(input).toHaveTextContent('Choose');
    selectFiles(container, [file1]);
    expect(input).toHaveTextContent('first.png');
    expect(input).toHaveAccessibleDescription('first.png');
  });

  it('describes the selected file alongside the error, help and caller descriptions', () => {
    const { container } = render(
      <>
        <p id="format">PNG only</p>
        <p id="limit">Up to 1 MB</p>
        <FileInput
          label="Attachment"
          description="Choose an image"
          error="File too large"
          aria-describedby="format limit"
        />
      </>
    );
    selectFiles(container, [file1]);
    const trigger = screen.getByRole('button', { name: 'Attachment' });
    expect(trigger).toHaveAccessibleDescription(/first\.png/);
    expect(trigger).toHaveAccessibleDescription(/File too large/);
    expect(trigger).toHaveAccessibleDescription(/Choose an image/);
    expect(trigger).toHaveAccessibleDescription(/PNG only/);
    expect(trigger).toHaveAccessibleDescription(/Up to 1 MB/);
  });

  it('keeps the file name separate from a warning with the default value id', () => {
    const props = {
      id: 'upload',
      label: 'Attachment',
      value: file1,
      description: 'PNG only',
      descriptionProps: { id: 'upload-value-value' },
      warning: 'Check before saving',
      warningProps: { id: 'upload-value' },
    };
    const { rerender } = render(<FileInput {...props} />);
    const trigger = screen.getByRole('button', { name: 'Attachment' });
    const fileId = screen.getByText('first.png').id;
    expect(screen.getByText('Check before saving')).toHaveAttribute('id', 'upload-value');
    expect(trigger).toHaveAccessibleDescription('first.png Check before saving PNG only');

    rerender(<FileInput {...props} error="Too large" />);
    expect(screen.getByText('first.png')).toHaveAttribute('id', fileId);
    expect(trigger).toHaveAccessibleDescription('first.png Too large PNG only');
  });

  it('keeps external labels separate from the fallback file name id', () => {
    render(
      <>
        <FileInput
          id="upload"
          value={file1}
          warningProps={{ id: 'upload-value' }}
          attributes={{ input: { 'aria-labelledby': 'upload-value-value' } }}
        />
        <span id="upload-value-value">Attachment</span>
      </>
    );
    expect(screen.getByRole('button', { name: 'Attachment' })).toHaveAccessibleDescription(
      'first.png'
    );
  });

  it('describes an externally labelled trigger with the displayed custom summary', () => {
    render(
      <>
        <span id="evidence">Evidence</span>
        <FileInput
          aria-labelledby="evidence"
          multiple
          defaultValue={[file1, file2]}
          valueComponent={({ value }) => (
            <span>{Array.isArray(value) && value.length} documents</span>
          )}
        />
      </>
    );
    expect(screen.getByRole('button', { name: 'Evidence' })).toHaveAccessibleDescription(
      '2 documents'
    );
  });

  it('resets value with clear button', async () => {
    const spy = jest.fn();
    render(
      <FileInput
        label="File"
        placeholder="Pick file"
        clearable
        defaultValue={file1}
        onChange={spy}
        clearButtonProps={{ 'aria-label': 'Clear' }}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(spy).toHaveBeenCalledWith(null);
    expect(screen.getByText('Pick file')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });

  it('returns focus to the trigger after clearing multiple files with Space', async () => {
    const onChange = jest.fn();
    render(
      <FileInput
        aria-label="Reports"
        multiple
        clearable
        defaultValue={[file1, file2]}
        onChange={onChange}
      />
    );
    const trigger = screen.getByRole('button', { name: 'Reports' });
    const clear = screen.getByRole('button', { name: 'Clear value' });
    await userEvent.tab();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAccessibleDescription('first.png, second.png');
    await userEvent.tab();
    expect(clear).toHaveFocus();
    await userEvent.keyboard('[Space]');
    expect(onChange).toHaveBeenCalledWith([]);
    expect(clear).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(trigger).not.toHaveAccessibleDescription(/first\.png|second\.png/);
  });

  it('keeps focus on Clear until the controlled value is cleared', async () => {
    const props = { label: 'File', clearable: true, onChange: jest.fn() };
    const { rerender } = render(<FileInput {...props} value={file1} />);
    const clear = screen.getByRole('button', { name: 'Clear value' });
    clear.focus();
    await userEvent.keyboard('{Enter}');
    expect(props.onChange).toHaveBeenCalledWith(null);
    expect(clear).toHaveFocus();
    expect(screen.getByText('first.png')).toBeInTheDocument();

    rerender(<FileInput {...props} value={null} />);
    expect(clear).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'File' })).toHaveFocus();
  });

  it('preserves focus moved by onChange when clearing a file', async () => {
    render(
      <>
        <FileInput
          label="File"
          defaultValue={file1}
          clearable
          clearButtonProps={{ 'aria-label': 'Remove attachment' }}
          onChange={() => screen.getByRole('button', { name: 'Next' }).focus()}
        />
        <button type="button">Next</button>
      </>
    );
    const clear = screen.getByRole('button', { name: 'Remove attachment' });
    clear.focus();
    await userEvent.keyboard('{Enter}');
    expect(clear).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
  });

  it('skips the disabled trigger and prevents clearing its value', async () => {
    const onChange = jest.fn();
    render(
      <>
        <FileInput
          label="File"
          disabled
          clearable
          defaultValue={file1}
          clearButtonProps={{ 'aria-label': 'Remove attachment' }}
          onChange={onChange}
        />
        <button type="button">Next</button>
      </>
    );
    const trigger = screen.getByRole('button', { name: 'File' });
    expect(trigger).toBeDisabled();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
    const clear = screen.getByRole('button', { name: 'Remove attachment' });
    expect(clear).toHaveAttribute('aria-disabled', 'true');
    clear.click();
    expect(onChange).not.toHaveBeenCalled();
    expect(trigger).toHaveTextContent('first.png');
  });

  it('does not open file picker and hides clear button when readOnly', async () => {
    const { container } = render(
      <FileInput
        label="File"
        readOnly
        clearable
        defaultValue={file1}
        clearButtonProps={{ 'aria-label': 'Clear' }}
      />
    );
    const clickSpy = jest.spyOn(getFileInput(container), 'click');
    const trigger = screen.getByRole('button', { name: 'File' });
    await userEvent.tab();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(trigger);
    expect(clickSpy).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });

  it('opens file picker on click', async () => {
    const { container } = render(<FileInput label="File" />);
    const clickSpy = jest.spyOn(getFileInput(container), 'click');
    await userEvent.click(screen.getByRole('button', { name: 'File' }));
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it('renders value with valueComponent', () => {
    render(
      <FileInput
        label="File"
        defaultValue={file1}
        valueComponent={({ value }) => <span>custom: {(value as File).name}</span>}
      />
    );
    expect(screen.getByText('custom: first.png')).toBeInTheDocument();
  });
});
