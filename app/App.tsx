import {useState} from 'react';
import resultsFile from './results.json';
import './App.css';

type ScenarioMetrics = {
  agreementRate: number;
  accuracyGivenAgreement: number;
  agreements?: number;
  correctWhenAgreed?: number;
};

type Results = {
  label: string;
  modelAccuracy: number;
  totalTrials: number;
  developmentTrials: number;
  lockedValidationTrials: number;
  seed: number;
  theory: Record<string, ScenarioMetrics>;
  development: Record<string, ScenarioMetrics>;
  validation: Record<string, ScenarioMetrics> | null;
};

const results = resultsFile as Results;
const scenarios = [
  {key: 'automatic', number: '01', name: '“Yes, dear!”', short: 'Automatic agreement'},
  {key: 'repeat', number: '02', name: '“I checked it twice!”', short: 'Same check repeated'},
  {key: 'independent', number: '03', name: '“Let me check for myself.”', short: 'Independent agreement'},
] as const;

function percent(value: number) {
  return `${(value * 100).toFixed(1)}%`;
}

export default function App() {
  const [p, setP] = useState(results.modelAccuracy);
  const independentAgreement = p * p + (1 - p) * (1 - p);
  const independentAccuracy = (p * p) / independentAgreement;
  const dynamicAccuracy = [p, p, independentAccuracy];
  const dynamicAgreement = [1, 1, independentAgreement];

  return (
    <main className="page-shell">
      <header className="hero">
        <p className="eyebrow">A small probability experiment</p>
        <h1>Is the Wife Always Right, or Is the Husband Just Agreeing?</h1>
        <p className="subtitle">A Probability Experiment on Agreement, Certainty, and Independent Verification</p>
        <p className="hero-note">A playful title for a serious question: when people agree, how much does that agreement tell us?</p>
      </header>

      <section className="panel question-panel" aria-labelledby="question-heading">
        <h2 id="question-heading">The question</h2>
        <p className="research-question">Does independent agreement increase the probability that an answer is correct compared with automatic agreement or repeating the same check with the same evidence?</p>
        <div className="hypothesis"><strong>My starting prediction</strong><p>Independent agreement should make a correct answer more likely, if each person is reasonably accurate and their judgments are truly independent. This is an informed prediction: I had already discussed some theoretical possibilities before running the simulation.</p></div>
      </section>

      <section className="section-heading">
        <p className="eyebrow">Three ways to agree</p>
        <h2>Matching answers can come from different processes</h2>
      </section>
      <section className="scenario-grid" aria-label="The three modeled scenarios">
        <article className="scenario-card">
          <span className="scenario-number">01</span>
          <h3>“Yes, dear!”</h3>
          <p>The husband accepts the wife’s answer without checking the evidence himself.</p>
          <p className="scenario-result">They always agree in this model. The shared answer has the wife’s accuracy, <em>p</em>.</p>
        </article>
        <article className="scenario-card">
          <span className="scenario-number">02</span>
          <h3>“I checked it twice!”</h3>
          <p>The wife repeats the same check with the same information and reasoning.</p>
          <p className="scenario-result">The repeated result adds no independent evidence. Agreement is always 100%; accuracy remains <em>p</em>.</p>
        </article>
        <article className="scenario-card featured-card">
          <span className="scenario-number">03</span>
          <h3>“Let me check for myself.”</h3>
          <p>Both answer independently before sharing, with the same accuracy <em>p</em>.</p>
          <p className="scenario-result">They agree less often, but matching answers can be more informative under the model’s assumptions.</p>
        </article>
      </section>

      <section className="panel model-panel" aria-labelledby="model-heading">
        <div>
          <p className="eyebrow">The model’s story</p>
          <h2 id="model-heading">What the model assumes</h2>
          <ul className="assumption-list">
            <li>Each trial has a true-or-false answer, with true and false equally likely.</li>
            <li>Each person who decides independently is correct with probability <em>p</em>, equally for true and false answers.</li>
            <li>Independent judgments make independent errors once the correct answer is fixed.</li>
            <li>Automatic agreement copies the wife’s answer. The repeated check returns the same answer because it uses identical evidence and reasoning.</li>
          </ul>
          <p className="certainty-note"><strong>Three different ideas:</strong> agreement means answers match; accuracy means an answer matches the truth; certainty means how convinced someone feels. This model measures the first two, not felt certainty.</p>
        </div>
      </section>

      <section className="panel explorer" aria-labelledby="explorer-heading">
        <p className="eyebrow">Explore the assumption</p>
        <h2 id="explorer-heading">What if each person were more or less accurate?</h2>
        <p>Move the slider to change <em>p</em>. The chart updates the model’s theoretical predictions; it does not rerun the simulation.</p>
        <label className="slider-label" htmlFor="accuracy-slider">Accuracy for each independent judgment: <strong>{percent(p)}</strong></label>
        <input id="accuracy-slider" className="slider" type="range" min="0.5" max="0.99" step="0.01" value={p} onChange={event => setP(Number(event.target.value))} aria-describedby="slider-help" />
        <p id="slider-help" className="small-note">The slider changes a hypothetical model parameter. The simulated results below stay at the approved value, <em>p</em> = 0.80.</p>
        <div className="chart-wrap" role="img" aria-label={`Theoretical probability the shared answer is correct when the couple agrees: automatic agreement ${percent(dynamicAccuracy[0])}; repeated check ${percent(dynamicAccuracy[1])}; independent agreement ${percent(dynamicAccuracy[2])}. Agreement rates are ${percent(dynamicAgreement[0])}, ${percent(dynamicAgreement[1])}, and ${percent(dynamicAgreement[2])}.`}>
          <div className="chart-title">Theoretical accuracy, given agreement</div>
          {scenarios.map((scenario, index) => (
            <div className="chart-row" key={scenario.key}>
              <div className="chart-label">{scenario.short}</div>
              <div className="bar-track"><div className={`bar ${index === 2 ? 'bar-independent' : ''}`} style={{width: `${dynamicAccuracy[index] * 100}%`}} /></div>
              <strong className="chart-value">{percent(dynamicAccuracy[index])}</strong>
            </div>
          ))}
          <div className="chart-axis"><span>0%</span><span>50%</span><span>100%</span></div>
        </div>
        <div className="mini-metrics">
          {scenarios.map((scenario, index) => <p key={scenario.key}><strong>{scenario.short}:</strong> agreement rate {percent(dynamicAgreement[index])}</p>)}
        </div>
      </section>

      <section className="panel explanation-panel" aria-labelledby="why-heading">
        <p className="eyebrow">Why less frequent agreement can be more informative</p>
        <h2 id="why-heading">A matching answer is useful when it comes from a separate judgment</h2>
        <p>At the approved <em>p</em> = 0.80, two independent people are both correct on 64% of questions and both wrong on 4%. They agree in those cases, so among their matching answers, 64 out of 68 percentage points are correct. They disagree on the remaining 32%, when one is right and the other is wrong.</p>
        <p>Automatic agreement and an identical repeat check always match, but they provide only one answer’s worth of evidence. The model therefore leaves their accuracy at 80%. Independent agreement happens less often (68% predicted), but its matching answers are predicted to be correct 94.1% of the time.</p>
        <p className="callout">Even independent agreement does not guarantee correctness: in the model, both people can independently make the same mistake.</p>
      </section>

      <section className="panel results-panel" aria-labelledby="results-heading">
        <p className="eyebrow">Predictions and simulated results</p>
        <h2 id="results-heading">The theory and simulation are close, but they are not the same thing</h2>
        <p>The theoretical columns come from probability formulas. The simulated columns count outcomes from hypothetical trials generated by the Python program. No real couples or survey data were used.</p>
        <div className="table-scroll">
          <table>
            <caption>All accuracy values are conditional on the couple agreeing.</caption>
            <thead><tr><th scope="col">Scenario</th><th scope="col">Theory: agree</th><th scope="col">Theory: correct when agreed</th><th scope="col">Development simulation: agree</th><th scope="col">Development simulation: correct when agreed</th><th scope="col">Locked test set: agree</th><th scope="col">Locked test set: correct when agreed</th></tr></thead>
            <tbody>
              {scenarios.map(scenario => {
                const theory = results.theory[scenario.key];
                const dev = results.development[scenario.key];
                const validation = results.validation?.[scenario.key];
                return <tr key={scenario.key}><th scope="row">{scenario.short}</th><td>{percent(theory.agreementRate)}</td><td>{percent(theory.accuracyGivenAgreement)}</td><td>{percent(dev.agreementRate)} ({dev.agreements} / {results.developmentTrials})</td><td>{percent(dev.accuracyGivenAgreement)} ({dev.correctWhenAgreed} correct)</td><td>{validation ? `${percent(validation.agreementRate)} (${validation.agreements} / ${results.lockedValidationTrials})` : 'Still locked'}</td><td>{validation ? `${percent(validation.accuracyGivenAgreement)} (${validation.correctWhenAgreed} correct)` : 'Still locked'}</td></tr>;
              })}
            </tbody>
          </table>
        </div>
        <div className="result-note"><strong>Development:</strong> {results.developmentTrials.toLocaleString()} simulated trials. The automatic and repeated-check scenarios use the same wife answer, so their results match exactly. Independent agreement occurred in {results.development.independent.agreements} of {results.developmentTrials} trials ({percent(results.development.independent.agreementRate)}); {results.development.independent.correctWhenAgreed} of those shared answers were correct ({percent(results.development.independent.accuracyGivenAgreement)}).</div>
        <div className="result-note"><strong>Locked test set, opened once:</strong> {results.lockedValidationTrials.toLocaleString()} simulated trials were held aside until the theory and development results were prepared. Independent agreement occurred in {results.validation?.independent.agreements} trials ({percent(results.validation?.independent.agreementRate ?? 0)}); {results.validation?.independent.correctWhenAgreed} of those shared answers were correct ({percent(results.validation?.independent.accuracyGivenAgreement ?? 0)}). The automatic/repeated answer was correct in {results.validation?.automatic.correctWhenAgreed} of {results.lockedValidationTrials} trials.</div>
      </section>

      <section className="two-column">
        <article className="panel">
          <p className="eyebrow">Limits</p>
          <h2>What this experiment cannot show</h2>
          <ul className="assumption-list">
            <li>The 80% accuracy is hypothetical, not measured for husbands, wives, or anyone else.</li>
            <li>Real people can share information, biases, or social pressure, so their errors may not be independent.</li>
            <li>The repeated-check scenario assumes an exact repeat. A careful recheck with new evidence could behave differently.</li>
            <li>The experiment does not measure subjective certainty or test claims about cancellation, public opinion, or society.</li>
          </ul>
        </article>
        <article className="panel">
          <p className="eyebrow">Broader reflection</p>
          <h2>Independent thinking is not the same as disagreeing</h2>
          <p>People can reach the same conclusion after checking evidence independently. That agreement can be stronger evidence than copying an answer, if their judgments are accurate and their errors are not shared.</p>
          <p>This small model illustrates one reason to examine how agreement was reached. It does not prove how people behave in a marriage or any wider social setting.</p>
        </article>
      </section>

      <section className="panel methods-panel">
        <p className="eyebrow">How the project was made</p>
        <h2>Method and AI use</h2>
        <p>The approved model uses <em>p</em> = 0.80 and 10,000 simulated true-or-false trials: 8,000 development trials and a 2,000-trial locked test set. The test set was opened once after the model and site were prepared. Theoretical predictions are calculated separately from simulated outcomes.</p>
        <p>The student chose the research question, hypothesis, model assumptions, parameter, and interpretation. AI helped write and run the simulation, check its mathematical formulas, build this website, and prepare supporting materials. AI-generated implementation and calculations are identified as such; the student’s personal motivation and decisions remain their own.</p>
        <p className="small-note">Data: simulated data generated for this project by the Python model; no external data source or real participant data.</p>
      </section>
      <footer><span>Probability for AI · Final project</span><span>Agreement is evidence only when we understand how it was reached.</span></footer>
    </main>
  );
}
