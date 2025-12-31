import { useNavigate } from 'react-router-dom';
import Input from '../../components/Input';
import './translatorBalancePage.css';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useEffect, useState } from 'react';
import api from '../../services/api';
import Button from '../../components/Button';
import '../../i18n';
import { useTranslation } from 'react-i18next';

type TranslatorBalancePageFormTypes = {
  bankAccountNumber: string;
  bankName: string;
  amountToWithdraw: number;
};

export default function TranslatorBalancePage() {
  const [balance, setBalance] = useState<number | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitLoading, setIsSubmitLoading] = useState<boolean>(false);
  const [modal, setModal] = useState<boolean>(false);

  const navigate = useNavigate();

  const { t } = useTranslation('translatorBalancePage');

  useEffect(() => {
  setIsLoading(true);

  async function fetchTranslatorBalance() {
    try {
      const token =
        localStorage.getItem('token') ||
        localStorage.getItem('accessToken');

      if (!token) {
        setApiError('Token not found');
        return;
      }

      const res = await api.get('/profile/balance', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBalance(res.data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setApiError(err.message);
      } else {
        setApiError('Unknown Error');
      }
    } finally {
      setIsLoading(false);
    }
  }

  fetchTranslatorBalance();
}, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TranslatorBalancePageFormTypes>({ defaultValues: { bankName: '' } });

  const onSubmit: SubmitHandler<TranslatorBalancePageFormTypes> = async (data) => {
  setIsSubmitLoading(true);

  try {
    const token =
      localStorage.getItem('token') ||
      localStorage.getItem('accessToken');

    if (!token) {
      setApiError('Token not found');
      return;
    }

    await api.post('/translator/withdrawal', {
  amount: Number(data.amountToWithdraw),
});

    reset();
    setModal(true);
  } catch (err: unknown) {
    if (err instanceof Error) {
      setApiError(err.message);
    } else {
      setApiError(String(err));
    }
  } finally {
    setIsSubmitLoading(false);
  }
};

  return (
    <div className="translator-balance-page-container">
      <div
        onClick={() => {
          navigate('/translator-home-page/translator-balance-home-page');
        }}
        className="translator-balance-page-back-btn"
      >
        <img src="../../../public/translator-pages-images/arrow-left.svg" alt="arrow-left" />
      </div>

      <h1>{t('withdrawal_of_funds_heading')}</h1>
      <h2>{t('withdrawal_of_funds_page_text')}</h2>

      <form onSubmit={handleSubmit(onSubmit)}>
        <label htmlFor="bankAccountNumber" className="translator-balance-page-input-label">
          {t('bank_account_number_label')}
        </label>
        <div style={{ marginBottom: '20px' }}>
          <Input
            placeholder={t('bank_account_number_input_placeholder')}
            id="bankAccountNumber"
            className="input-bank-account-number"
            register={register('bankAccountNumber', {
              required: t('field_required'),
            })}
          />
          {errors.bankAccountNumber && (
            <p style={{ marginTop: '10px', color: '#B50000', fontSize: '14px' }}>{errors.bankAccountNumber.message}</p>
          )}
        </div>

        <label htmlFor="bankName" className="translator-balance-page-input-label">
          {t('bank_name_label')}
        </label>
        <br />
        <select
          {...register('bankName', {
            required: t('field_required'),
          })}
          id="bankName"
          className="bankNameSelect"
        >
          <option value="" disabled>
            {t('bank_name_input_placeholder')}
          </option>
          <option value="name of bank">name of bank</option>
        </select>
        {errors.bankName && (
          <p style={{ marginTop: '-10px', marginBottom: '20px', color: '#B50000', fontSize: '14px' }}>
            {errors.bankName.message}
          </p>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <label htmlFor="amountToWithdraw" className="translator-balance-page-input-label">
            {t('amount_to_withdraw_label')}
          </label>

          {isLoading ? (
            <p style={{ color: '#191D31', marginBottom: '10px', fontSize: '12px' }}>{t('loading')}</p>
          ) : (
            <p style={{ color: '#191D31', marginBottom: '10px', fontSize: '12px' }}>
              ({t('balance_label')} {balance} {t('currency')})
            </p>
          )}
        </div>
        <Input
          placeholder={t('amount_to_withdraw_input_placeholder')}
          id="amountToWithdraw"
          className="input-amount-to-withdraw"
          register={register('amountToWithdraw', {
            required: t('field_required'),
          })}
        />
        {errors.amountToWithdraw && (
          <p style={{ marginTop: '10px', color: '#B50000', fontSize: '14px' }}>{errors.amountToWithdraw.message}</p>
        )}

        {apiError && <p style={{ color: '#B50000' }}>{apiError}</p>}

        <Button
          text={isSubmitLoading ? t('loading') : t('withdraw_btn')}
          type="submit"
          className="withdraw-button"
          style={{ marginTop: '45px', marginBottom: '30px' }}
        />

        <div style={{ color: '#A7A9B7', fontSize: '14px', textAlign: 'center', marginBottom: '76px' }}>
          {t('support_btn')}
        </div>
      </form>
      {modal && (
        <div className="balance-page-modal-overlay">
          <div className="balance-page-modal-content">
            <img
              className="balance-page-modal-image"
              src="../../../public/translator-pages-images/Image-container.png"
              alt="image"
            />
            <div className="balance-page-modal-gradient">
              <div className="balance-page-modal-text">
                <p className="balance-page-modal-title">{t('modal_heading')}</p>
                <p className="balance-page-modal-text-content">{t('modal_content')}</p>
              </div>
              <div className="balance-page-modal-button">
                <Button
                  text={t('modal_btn')}
                  className="balance-page-confirm-button-modal"
                  onClick={() => {
                    setModal(false);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
