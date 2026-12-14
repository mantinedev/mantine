import { Children, isValidElement } from 'react';
import Link from 'next/link';
import { Anchor } from '@mantine/core';
import { MdxCode } from '../MdxTypography/MdxTypography';
import classes from './MdxLink.module.css';

export function MdxLink({ href, children, ...others }: React.ComponentProps<'a'>) {
  const replaced = href?.replace('https://mantine.dev', '');
  const label = Children.map(children, (child) =>
    isValidElement<React.ComponentProps<'code'>>(child) && child.type === MdxCode
      ? child.props.children
      : child
  );

  if (replaced && !replaced?.startsWith('http') && replaced.trim().length > 0) {
    return (
      <Anchor className={classes.link} component={Link} href={replaced} {...others}>
        {label}
      </Anchor>
    );
  }

  return (
    <Anchor className={classes.link} href={href} {...others}>
      {label}
    </Anchor>
  );
}
