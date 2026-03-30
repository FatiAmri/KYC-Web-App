import { useState, useRef, useEffect } from "react";

const Drop = () => {
  const [isOpen, setIsOpen] = useState(false);
  const imageRef = useRef(null);
  const [dropdownStyle, setDropdownStyle] = useState({});

  useEffect(() => {
    if (imageRef.current) {
      const imageRect = imageRef.current.getBoundingClientRect();
      setDropdownStyle({
        position: "fixed",
        top: imageRect.bottom + "px",
        left: imageRect.left + "px",
      });
    }
  }, [imageRef]);

  return (
    <div className="relative flex items-center">
      <img
        src="/images/profile/man.png"
        className="absolute w-20 h-20 md:w-28 md:h-28 left-4 object-cover rounded-full ring-4 ring-white"
        ref={imageRef}
        onClick={() => setIsOpen((prev) => !prev)}
      />
      {isOpen && (
        <ul className="pl-6 bg-cyan-400" style={dropdownStyle}>
          <li>Setting</li>
          <li>mot de passe</li>
          <li>something</li>
        </ul>
      )}
    </div>
  );
};

export default Drop;
