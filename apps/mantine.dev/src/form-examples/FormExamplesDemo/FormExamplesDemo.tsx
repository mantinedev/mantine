import cx from 'clsx';
import { RemoveScroll, Text } from '@mantine/core';
import { ExampleCode } from '@/components/ExampleCode/ExampleCode';
import { FORM_EXAMPLES_COMPONENTS, FormExampleId } from '../examples';
import { FORM_EXAMPLES_DATA } from '../form-examples-data';
import classes from './FormExamplesDemo.module.css';

interface FormExamplesDemoProps {
  exampleId: FormExampleId;
}

export function FormExamplesDemo({ exampleId: id }: FormExamplesDemoProps) {
  const codeData = FORM_EXAMPLES_COMPONENTS[id];
  const metaData = FORM_EXAMPLES_DATA.find((item) => item.id === id);

  if (!codeData || !metaData) {
    return null;
  }

  return (
    <div className={classes.root}>
      <div className={cx(classes.preview, RemoveScroll.classNames.zeroRight)}>
        <div className={classes.header}>
          <Text className={classes.title}>{metaData.name}</Text>
          <Text className={classes.description}>
            {metaData.fullDescription || metaData.description}
          </Text>
        </div>
        <div className={classes.inner} style={{ minHeight: metaData.minHeight }}>
          <div
            className={classes.wrapper}
            key={id}
            data-full-width={metaData.fullWidth || undefined}
          >
            <codeData.component />
          </div>
        </div>
      </div>
      <div className={classes.code}>
        <ExampleCode
          key={id}
          code={codeData.code}
          treeStickyTop="var(--docs-main-header-section-height)"
        />
      </div>
    </div>
  );
}
