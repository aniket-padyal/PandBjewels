// One field of the inquiry form: label on top, the input (children), and the
// error message under it. The input itself is passed in, because it can be
// an <input>, <select> or <textarea>.
type Props = {
  id: string; // the input's id: the label points to it
  label: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
};

const FormField = ({ id, label, optional = false, error, children }: Props) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium">
      {label}
      {optional && <span className="font-normal text-gray-500 dark:text-gray-400"> (optional)</span>}
    </label>
    <div className="mt-1">{children}</div>
    {error && (
      // The input points to this with aria-describedby, so screen readers read it out
      <p id={`${id}-error`} className="mt-1 text-sm text-red-700 dark:text-red-400">
        {error}
      </p>
    )}
  </div>
);

export default FormField;
