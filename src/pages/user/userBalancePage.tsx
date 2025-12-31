import './userBalancePage.css';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../../components/Input';
import { useForm, type SubmitHandler } from 'react-hook-form';
import Button from '../../components/Button';
import api from '../../services/api';
import '../../i18n';
import { useTranslation } from 'react-i18next';

type UserBalancePageFormTypes = {
  nameOfBank: string;
  senderName: string;
  topUpAmount: number;
};

export default function UserBalancePage() {
  const [modal, setModal] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation('userBalancePage');

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<UserBalancePageFormTypes>();

  const selectedTopUpAmount = watch('topUpAmount');

  const onSubmit: SubmitHandler<UserBalancePageFormTypes> = async (data) => {
    setIsLoading(true);
    try {
      await api.post('/user/deposit', {
        accountHolder: data.senderName,
        nameOfBank: data.nameOfBank,
        won: Number(data.topUpAmount),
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
      setIsLoading(false);
    }
  };
  return (
    <div className="user-balance-page-container">
      <div
        onClick={() => {
          navigate('/user-home-page/user-balance-home-page');
        }}
        className="back-button"
      >
        <img src="../../public/arrow.svg" alt="arrow" />
      </div>
      <h1>{t('top_up_balance_label')}</h1>
      <h2>{t('top_up_balance_text')}</h2>

      <form onSubmit={handleSubmit(onSubmit)}>
        <label className="input-label">{t('account_for_top_up_label')}</label>

        <div
          style={{
            height: '163px',
            background: '#015F76',
            borderRadius: '12px',
            marginBottom: '20px',
            position: 'relative',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              height: '100%',
              paddingLeft: '18px',
              paddingRight: '19px',
            }}
          >
            <p style={{ color: '#FFFFFF', fontSize: '21px' }}>1234 5678 9101 1234</p>
            <p style={{ color: '#A7A9B7', fontSize: '14px' }}>{t('copy_btn')}</p>
          </div>

          <div
            style={{
              position: 'absolute',
              bottom: '14px',
              right: '19px',
            }}
          >
            <select
              style={{ color: '#FFFFFF', fontSize: '14px' }}
              {...register('nameOfBank', { required: t('field_required') })}
            >
              <option value="">{t('select_name_of_bank_label')}</option>
              <option value="Name of bank">Name of bank</option>
            </select>
          </div>
        </div>
        {errors.nameOfBank && (
          <p style={{ marginTop: '-10px', marginBottom: '25px', color: '#B50000', fontSize: '14px' }}>
            {errors.nameOfBank.message}
          </p>
        )}
        <label className="input-label" htmlFor="senderName">
          {t('sender_name_label')}
        </label>
        <br />
        <div style={{ marginBottom: '20px' }}>
          <Input
            placeholder={t('input_placeholder')}
            id="senderName"
            className={`input-senderName ${errors.senderName && 'onerror-input-senderName'}`}
            register={register('senderName', {
              required: t('field_required'),
            })}
          />
          {errors.senderName && (
            <p style={{ marginTop: '10px', color: '#B50000', fontSize: '14px' }}>{errors.senderName.message}</p>
          )}
        </div>

        <label className="input-label">{t('amount_to_top_up_label')}</label>
        <br />
        <label className="top-up-amount-label">
          <div
            style={{
              display: 'flex',
              position: 'relative',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <input type="radio" value={10000} {...register('topUpAmount', { required: t('field_required') })} />
            10,000 {t('currency')}
            {Number(selectedTopUpAmount) === 10000 && (
              <div>
                <img
                  src="../../../public/user-pages-images/tick-square.svg"
                  alt="tick-square"
                  style={{ marginRight: '10px' }}
                />
              </div>
            )}
          </div>
        </label>
        <br />

        <label className="top-up-amount-label">
          <div
            style={{
              display: 'flex',
              position: 'relative',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <input type="radio" value={30000} {...register('topUpAmount', { required: t('field_required') })} />
            30,000 {t('currency')}
            {Number(selectedTopUpAmount) === 30000 && (
              <div>
                <img
                  src="../../../public/user-pages-images/tick-square.svg"
                  alt="tick-square"
                  style={{ marginRight: '10px' }}
                />
              </div>
            )}
          </div>
        </label>
        <br />

        <label className="top-up-amount-label">
          <div
            style={{
              display: 'flex',
              position: 'relative',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <input type="radio" value={50000} {...register('topUpAmount', { required: t('field_required') })} />
            50,000 {t('currency')}
            {Number(selectedTopUpAmount) === 50000 && (
              <div>
                <img
                  src="../../../public/user-pages-images/tick-square.svg"
                  alt="tick-square"
                  style={{ marginRight: '10px' }}
                />
              </div>
            )}
          </div>
        </label>
        <br />

        <label className="top-up-amount-label">
          <div
            style={{
              display: 'flex',
              position: 'relative',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <input type="radio" value={100000} {...register('topUpAmount', { required: t('field_required') })} />
            100,000 {t('currency')}
            {Number(selectedTopUpAmount) === 100000 && (
              <div>
                <img
                  src="../../../public/user-pages-images/tick-square.svg"
                  alt="tick-square"
                  style={{ marginRight: '10px' }}
                />
              </div>
            )}
          </div>
        </label>
        {errors.topUpAmount && (
          <p style={{ marginTop: '10px', color: '#B50000', fontSize: '14px' }}>{errors.topUpAmount.message}</p>
        )}

        {apiError && <p style={{ color: '#B50000' }}>{apiError}</p>}

        <Button
          text={isLoading ? t('loading') : t('request_top_up_btn')}
          type="submit"
          className="request-top-up-button"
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
              src="../../../public/user-pages-images/Image-container.png"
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
