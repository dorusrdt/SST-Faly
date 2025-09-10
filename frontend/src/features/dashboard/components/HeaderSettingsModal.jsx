import { useState } from "react";
import Modal from "/src/components/Modal";
import { useAuth } from "/src/features/auth/AuthContext";
import { userService } from "../services/userService";
import Input from "/src/components/Input";
import Button from "/src/components/Button";
import checkValidPassword from "/src/utils/checkValidPassword";
import { useQuickMessage } from "../../quickMessage/QuickMessageContext";

export default function HeaderSettingsModal({ children }) {
  const auth = useAuth();
  const { showMessage } = useQuickMessage();

  const [show, setShow] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [newUserUsername, setNewUserUsername] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [confirmNewUserPassword, setConfirmNewUserPassword] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword){
      showMessage("Veuillez remplir tous les champs", {className:"bg-orange-500"});
      return;
    }

    if(!checkValidPassword(newPassword)) {
      showMessage("Mot de passe invalide, assurez vous que le mot de passe contient au moins 8 caractères, une majuscule, une minuscule et un chiffre", {className:"bg-orange-500"});
      return;
    }

    if (newPassword !== confirmPassword){
      showMessage("Les mots de passe ne correspondent pas", {className:"bg-orange-500"});
      return;
    }

    try {
      const result = await userService.changePassword({ 
        userId: auth.user.id, 
        oldPassword: oldPassword,
        newPassword: newPassword 
      });
      
      if (result.success) {
        showMessage("Mot de passe modifié avec succès", {className: "bg-green-500"});
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShow(false);
      } else {
        showMessage(result.error || "Erreur lors de la modification", {className: "bg-red-500"});
      }
    } catch (err) {
      console.error(err);
      showMessage("Erreur lors de la modification", {className: "bg-red-500"});
    }
  };

  const handleAddUser = async () => {
    if (!newUserUsername || !newUserPassword || !confirmNewUserPassword || !adminPassword) {
      showMessage("Veuillez remplir tous les champs", {className: "bg-orange-500"});
      return;
    }

    if (newUserPassword !== confirmNewUserPassword) {
      showMessage("Les mots de passe ne correspondent pas", {className: "bg-orange-500"});
      return;
    }

    if(!checkValidPassword(newUserPassword)) {
      showMessage("Mot de passe invalide, assurez vous que le mot de passe contient au moins 8 caractères, une majuscule, une minuscule et un chiffre", {className:"bg-orange-500"});
      return;
    }

    try {
      const result = await userService.addUser({
        name: newUserUsername,
        password: newUserPassword,
        corporateId: auth.user.corporateId,
        adminPassword: adminPassword
      });

      if (result.success) {
        showMessage(`Utilisateur ${result.user.name} ajouté avec succès !`, {className: "bg-green-500"});
        setNewUserUsername("");
        setNewUserPassword("");
        setConfirmNewUserPassword("");
        setAdminPassword("");
        setShow(false);
      } else {
        showMessage(result.error || "Erreur lors de la création de l'utilisateur", {className: "bg-red-500"});
      }
    } catch (err) {
      console.error(err);
      showMessage("Erreur lors de la création de l'utilisateur", {className: "bg-red-500"});
    }
  };

  return (
    <>
      <button
        onClick={() => setShow(true)}
        className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition"
      >
        {children}
      </button>

      <Modal show={show} onClose={() => setShow(false)}>
        <div className="space-y-4 p-10">
          <h3 className="font-semibold text-gray-800 text-sm uppercase tracking-wide mb-2">
            Changer le mot de passe
          </h3>
          <Input type="password" placeholder="Ancien mot de passe" value={oldPassword} onChange={e => setOldPassword(e.target.value)} />
          <Input type="password" placeholder="Nouveau mot de passe" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
          <Input type="password" placeholder="Confirmer le mot de passe" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
          <Button onClick={handleChangePassword} className="w-full bg-blue-600 hover:bg-blue-700 text-white">Changer</Button>

          {auth.user.role === "superadmin" && (
            <div className="mt-6 pt-4 space-y-3">
              <h3 className="font-semibold text-gray-800 text-sm uppercase tracking-wide mb-2">
                Ajouter un utilisateur
              </h3>
              <Input type="text" placeholder="Nom d'utilisateur" value={newUserUsername} onChange={e => setNewUserUsername(e.target.value)} />
              <Input type="password" placeholder="Mot de passe" value={newUserPassword} onChange={e => setNewUserPassword(e.target.value)} />
              <Input type="password" placeholder="Confirmer le mot de passe" value={confirmNewUserPassword} onChange={e => setConfirmNewUserPassword(e.target.value)} />
              <Input type="password" placeholder="Mot de passe administrateur" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} />
              <Button onClick={handleAddUser} className="w-full bg-green-600 hover:bg-green-700 text-white">Ajouter</Button>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
