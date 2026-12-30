import { Fragment, useId, useState, type FormEvent, type ReactNode } from 'react';
import { Dialog } from './Dialog';
import { More } from './More';

export interface Field<Name extends string> {
  name: Name;
  label: string;
  type?: 'text' | 'date' | 'time';
  /** Quick picks shown under a text box. */
  suggestions?: string[];
  /** Message shown when a required field is left empty. */
  required?: string;
  /** Tucks the field under "Add details". */
  more?: boolean;
}

type Values<Name extends string> = Record<Name, string>;

interface FormDialogProps<Name extends string> {
  title: string;
  fields: Field<Name>[];
  initial: Values<Name>;
  saveLabel: string;
  /** Extra checks across fields. Return an error message, or nothing if all is well. */
  check?: (values: Values<Name>) => string | undefined;
  onSave: (values: Values<Name>) => void;
  onDelete?: () => void;
  onClose: () => void;
  /** Shown above the fields. */
  children?: ReactNode;
  /** Shown below the fields, and can depend on what's typed so far. */
  extra?: (values: Values<Name>) => ReactNode;
  /** Shown under "Add details", above its fields. */
  details?: ReactNode;
  /** Opens "Add details" from the start, as when editing. */
  detailsOpen?: boolean;
}

/** Every "Add" and "Edit" form in the app. Describe the fields and it does the rest. */
export function FormDialog<Name extends string>({ title, fields, initial, saveLabel, check, onSave, onDelete, onClose, children, extra, details, detailsOpen }: FormDialogProps<Name>) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState('');
  const errorId = useId();

  function change(name: Name, value: string) {
    setValues({ ...values, [name]: value });
    setError('');
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const trimmed = { ...values };
    for (const { name } of fields) trimmed[name] = values[name].trim();
    const missing = fields.find((field) => field.required && !trimmed[field.name]);
    const problem = missing?.required ?? check?.(trimmed);
    if (problem) return setError(problem);
    onSave(trimmed);
    onClose();
  }

  const renderField = ({ name, label, type = 'text', suggestions }: Field<Name>) => (
    <Fragment key={name}>
      <label className={type === 'text' ? undefined : 'half'}>
        {label}
        <input
          className="field"
          name={name}
          type={type}
          autoComplete="off"
          aria-describedby={error ? errorId : undefined}
          value={values[name]}
          onChange={(event) => change(name, event.target.value)}
        />
      </label>
      {suggestions && suggestions.length > 0 && (
        <div className="suggestions" role="group" aria-label="Our ideas">
          {suggestions.map((text) => <button key={text} type="button" className={`btn ${values[name] === text ? 'on' : ''}`} onClick={() => change(name, text)}>{text}</button>)}
        </div>
      )}
    </Fragment>
  );
  const extraFields = fields.filter((field) => field.more);

  return (
    <Dialog title={title} onClose={onClose}>
      <form className="form" onSubmit={submit} noValidate>
        {children}
        <div className="fields">{fields.filter((field) => !field.more).map(renderField)}</div>
        {extraFields.length > 0 && (
          <More label="Add details" startOpen={detailsOpen}>
            {details}
            <div className="fields">{extraFields.map(renderField)}</div>
          </More>
        )}
        {extra?.(values)}
        {error && <p id={errorId} role="alert" className="error">{error}</p>}
        <button className="btn primary">{saveLabel}</button>
        <div className="form-end">
          <button type="button" className="btn quiet" onClick={onClose}>Cancel</button>
          {onDelete && <button type="button" className="btn quiet" onClick={() => { onDelete(); onClose(); }}>Delete</button>}
        </div>
      </form>
    </Dialog>
  );
}
