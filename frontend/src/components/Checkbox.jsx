export default function Checkbox({ id, label, checked, onChange, ...props }) {
  return (
    <div className="flex flex-row items-center">
      <input
        className="mr-2 w-4 h-4 cursor-pointer"
        type="checkbox"
        id={id}
        checked={checked}
        onChange={onChange}
        {...props}
      />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}
