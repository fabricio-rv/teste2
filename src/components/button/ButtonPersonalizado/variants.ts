
interface ButtonStyle {
   button: {
      backgroundColor: string;
      borderWidth?: number;
      borderColor?: string;
   };
   title: {
      color: string;
      fontSize?: number;
   };
   icon: {
      color: string;
   };
}

export interface ButtonVariant {
   enabled: ButtonStyle;
   disabled: ButtonStyle;
}

const buttonSecondary: ButtonVariant = {
   enabled: {
      button: {
         backgroundColor: "#000000",
      },
      title: {
         color: "#63c733",
      },
      icon: {
         color: "#FFFFFF",
      },
   },
   disabled: {
      button: {
         backgroundColor: "#F2F2F2",
      },
      title: {
         color: "#63c733",
      },
      icon: {
         color: "#FFFFFF",
      },
   },
};

const buttonPrimary: ButtonVariant = {
   enabled: {
      button: { backgroundColor: "#63c733" },
      title: { color: "#FFFFFF" },
      icon: { color: "#FFFFFF" },
   },
   disabled: {
      button: { backgroundColor: "#F2F2F2" },
      title: { color: "#FFFFFF" },
      icon: { color: "#FFFFFF" },
   },
};

const buttonOutLine: ButtonVariant = {
   enabled: {
      button: {
         borderWidth: 1, // Borda mais sutil
         borderColor: "#BDBDBD",
         backgroundColor: "transparent",
      },
      title: {
         color:  "#333333",
      },
      icon: {
         color:  "#333333",
      },
   },
   disabled: {
      button: {
         borderWidth: 1,
         borderColor: "#E0E0E0",
         backgroundColor: "transparent",
      },
      title: {
         color: "#BDBDBD",
      },
      icon: {
         color: "#BDBDBD",
      },
   },
};

const buttonBlack: ButtonVariant = {
   enabled: {
      button: {
         backgroundColor: "#000000",
      },
      title: {
         color: "#FFFFFF",
      },
      icon: {
         color: "#FFFFFF",
      },
   },
   disabled: {
      button: {
         backgroundColor: "#F2F2F2",
      },
      title: {
         color: "#FFFFFF",
      },
      icon: {
         color: "#FFFFFF",
      },
   },
};

const buttonWhite: ButtonVariant = {
   enabled: {
      button: {
         backgroundColor: "#FFFFFF",
      },
      title: {
         color: "#FFFFFF",
      },
      icon: {
         color: "#63c733",
      },
   },
   disabled: {
      button: {
         backgroundColor: "#F2F2F2",
      },
      title: {
         color: "#FFFFFF",
      },
      icon: {
         color: "#63c733",
      },
   },
};

const buttonTransparent: ButtonVariant = {
   enabled: {
      button: {
         backgroundColor: "transparent",
      },
      title: {
         color: "#27AE60",
         fontSize: 17,
      },
      icon: {
         color: "#27AE60",
      },
   },
   disabled: {
      button: {
         backgroundColor: "transparent",
      },
      title: {
         color: "#27AE60",
         fontSize: 17,
      },
      icon: {
         color: "#27AE60",
      },
   },
};
const buttonWhatsApp: ButtonVariant = {
   enabled: {
      button: { backgroundColor: "#219653" }, // Um verde consistente
      title: { color: "#FFFFFF" },
      icon: { color: "#FFFFFF" },
   },
   disabled: {
      button: { backgroundColor: "#F2F2F2" },
      title: { color: "#FFFFFF" },
      icon: { color: "#FFFFFF" },
   },
};

const buttonEmail: ButtonVariant = {
   enabled: {
      button: {
         backgroundColor: "transparent",
         borderWidth: 1,
         borderColor: "#BDBDBD",
      },
      title: { color:  "#333333" },
      icon: { color:  "#333333" },
   },
   disabled: {
      button: {
         backgroundColor: "transparent",
         borderWidth: 1,
         borderColor: "#E0E0E0",
      },
      title: { color: "#BDBDBD" },
      icon: { color: "#BDBDBD" },
   },
};

const buttonDanger: ButtonVariant = {
   enabled: {
      button: {
         backgroundColor: "#EB5757",
      },
      title: {
         color: "#FFFFFF",
      },
      icon: {
         color: "#FFFFFF",
      },
   },
   disabled: {
      button: {
         backgroundColor: "#F2F2F2",
      },
      title: {
         color: "#FFFFFF",
      },
      icon: {
         color: "#FFFFFF",
      },
   },
};


export const variants = {
   primary: buttonPrimary,
   secondary: buttonSecondary,
   outline: buttonOutLine,
   black: buttonBlack,
   white: buttonWhite,
   transparent: buttonTransparent,
   whatsapp: buttonWhatsApp,
   email: buttonEmail,
   danger: buttonDanger,
};
