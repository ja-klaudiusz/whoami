import classNames from "classnames";

const markClasses = [
  "top-0 left-0 -translate-full",
  "top-0 right-0 translate-x-full -translate-y-full rotate-90",
  "right-0 bottom-0 translate-full rotate-180",
  "bottom-0 left-0 -translate-x-full translate-y-full rotate-270",
];

export function CropMarks() {
  return (
    <>
      {markClasses.map((position) => (
        <i
          key={position}
          className={classNames(
            `
              absolute size-3
              before:absolute before:top-0 before:right-0 before:h-2 before:w-px before:bg-ink
              after:absolute after:bottom-0 after:left-0 after:h-px after:w-2 after:bg-ink
            `,
            position,
          )}
        />
      ))}
    </>
  );
}
