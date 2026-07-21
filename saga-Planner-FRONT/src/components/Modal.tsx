import React, { CSSProperties } from 'react';
import {
  Modal as ModalReactStrap,
  ModalHeader as HeaderReactStrap,
  ModalBody as ModalBodyReactStrap,
  ModalFooter as ModalFooterReactStrap,
} from 'reactstrap';

interface IModalProps {
  isOpen: boolean
  className?: string
  children?: React.ReactNode
  centered?: boolean
  fade?: boolean
  size?: string
  backdrop?: boolean
  style?: CSSProperties
}
export const Modal: React.FC<IModalProps> = ({
  isOpen = false,
  className,
  children,
  centered,
  fade,
  backdrop,
  style,
  ...rest
}) => {
  return (
    <div>
      <ModalReactStrap 
      isOpen={isOpen} 
      className={className} 
      centered={centered}
      fade={fade}
      backdrop={backdrop}
      style={style}
      {...rest}
      modalClassName="transparent-modal">
        {children}
      </ModalReactStrap>
    </div>
  );
};

interface IHeaderProps {
  toggle?(): void;
  padding?: string;
  children?: React.ReactNode;
}
export const HeaderModal: React.FC<IHeaderProps & React.HTMLAttributes<HTMLElement>> = ({
  toggle,
  padding,
  children,
}) => {
  return (
    <HeaderReactStrap
      toggle={toggle}
      style={{
        padding: padding || '15px',
      }}
    >
      {children}
    </HeaderReactStrap>
  );
};

interface IBodyProps {
  classname?: string;
  children?: React.ReactNode;
}
export const BodyModal: React.FC<IBodyProps> = ({ classname, children }) => {
  return (
    <ModalBodyReactStrap className={classname}>{children}</ModalBodyReactStrap>
  );
};

interface IFooterModalProps {
  classname?: string;
  children?: React.ReactNode;
}
export const FooterModal: React.FC<IFooterModalProps> = ({
  classname,
  children,
}) => {
  return (
    <ModalFooterReactStrap className={classname}>
      {children}
    </ModalFooterReactStrap>
  );
};
