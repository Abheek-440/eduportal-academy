const CourseForm = ({
  formData,
  handleChange,
  handleSubmit,
  handelFile,
  btnText,
}) => {
  return (
    <form
      onSubmit={handleSubmit}
      className="skeuo-card p-8 space-y-4"
    >
      <h2 className="text-2xl font-bold text-[#f3c46b] text-center">
        {btnText}
      </h2>

      {[
        { name: "title", placeholder: "Course Title" },
        { name: "instructor", placeholder: "Instructor Name" },
        { name: "price", placeholder: "Price", type: "number" },
        { name: "duration", placeholder: "Duration" },
        { name: "category", placeholder: "Category" },
      ].map((field) => (
        <input
          key={field.name}
          type={field.type || "text"}
          name={field.name}
          placeholder={field.placeholder}
          value={formData[field.name]}
          onChange={handleChange}
          className="input-field"
          required
        />
      ))}

      <textarea
        name="description"
        placeholder="Course Description"
        value={formData.description}
        onChange={handleChange}
        rows="4"
        className="input-field"
        required
      ></textarea>

      <input
        type="file"
        multiple
        onChange={handelFile}
        className="input-field file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border file:border-[#e6b45c] file:text-[#191106] file:font-bold file:bg-gradient-to-b file:from-[#e0a444] file:to-[#996012] file:cursor-pointer file:shadow-md"
      />

      <button className="btn-primary w-full py-3 rounded-xl">
        {btnText}
      </button>
    </form>
  );
};

export default CourseForm;
