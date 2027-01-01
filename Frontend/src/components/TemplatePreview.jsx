import Showcase from './Showcase';
import Kinetic from './Kinetic';
import LaunchPage from './LaunchPage';
import Iris from './Iris';
import Collection from './Collection';
import Edition from './Edition';
import AuthStage from './AuthStage';
import Scene from './Scene';
export default function TemplatePreview(props) {
  const { template, values, replay } = props;
  if (template.layout === 'kinetic') return <Kinetic {...props} />;
  if (template.layout === 'launch') return <LaunchPage template={template} values={values} />;
  if (template.layout === 'iris' && template.model) return <Showcase template={template} values={values} />;
  if (template.layout === 'iris') return <Iris template={template} values={values} />;
  if (template.layout === 'collection') return <Collection template={template} values={values} />;
  if (template.layout === 'edition') return <Edition template={template} values={values} />;
  if (template.layout === 'auth') return <AuthStage template={template} values={values} replay={replay} />;

  return <Scene {...props} />;
}
