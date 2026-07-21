/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { Modal, Button } from 'reactstrap';

type ChangePasswordModalProps = {
  isOpen: boolean;
  toggle: () => void;
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<void>;
};

const ModalTrocarSenha: React.FC<ChangePasswordModalProps> = ({ isOpen, toggle, onChangePassword }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (newPassword !== confirmNewPassword) {
      setError('A nova senha e a confirmação não coincidem.');
      return;
    }

    if (!newPassword || !currentPassword) {
      setError('Preencha todos os campos.');
      return;
    }

    try {
      setLoading(true);
      await onChangePassword(currentPassword, newPassword);
      toast.success('Senha alterada com sucesso!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err: any) {
      setError(err.message || 'Erro ao alterar a senha.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setError('');
    setSuccessMessage('');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    toggle();
  };

  return (
    <Modal isOpen={isOpen} toggle={handleClose} centered>
      <div className="modal-header">
        <h5 className="modal-title">Alterar Senha</h5>
        <button type="button" className="close" onClick={handleClose}>
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="modal-body">
          <input
            type="password"
            placeholder="Senha atual"
            className="form-control mb-2"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Nova senha"
            className="form-control mb-2"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Confirme a nova senha"
            className="form-control mb-2"
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            required
          />

          {error && <div className="text-danger my-2">{error}</div>}
          {successMessage && <div className="text-success my-2">{successMessage}</div>}
        </div>
        <div className="modal-footer">
          <Button color="secondary" type="button" onClick={handleClose} disabled={loading}>
            Cancelar
          </Button>
          <Button color="primary" type="submit" disabled={loading}>
            {loading ? 'Salvando...' : 'Salvar'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ModalTrocarSenha;
